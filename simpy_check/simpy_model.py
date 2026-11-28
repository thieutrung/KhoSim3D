"""Mô hình SimPy độc lập (mô phỏng sự kiện rời rạc) để đối chiếu với lõi KhoSim 3D.

Mô hình chỉ dùng: lịch xe (đã dịch giờ ngẫu nhiên), số cửa bãi, số xe nâng, thời gian chu kỳ
t mỗi pallet và quãng đường xe tải trong bãi. Mô hình KHÔNG tái hiện hình học kệ, nên t là tham số
đầu vào (lấy từ phép đo của KhoSim 3D); phần được kiểm chứng là động học hàng đợi: xe tải chờ cửa,
lệnh bốc dỡ chờ xe nâng, xe tải chiếm cửa đến khi bốc dỡ xong.
Chạy: python3 simpy_model.py [--cv 0] [--forklifts k] [--out file.json]
"""
import json, math, sys, argparse, statistics as st
import simpy

HERE = __file__.rsplit('/', 1)[0]
RES = HERE + '/../results/'
SPEED_FWD, SPEED_REV = 9.0, 3.6   # đơn vị/giây thực
REAL_TO_MIN = 0.25                # 1 giây thực = 0,25 phút mô phỏng (15 giây mô phỏng)


def dock_x(i, n):
    return (i - (n - 1) / 2) * 8


def path_times(dx):
    """Thời gian (phút mô phỏng) của chặng 1 và toàn bộ đường vào cửa, theo hình học trong mã nguồn."""
    pts = [((-95, 24), (dx + 16, 24), SPEED_FWD), ((dx + 16, 24), (dx + 20, 19), SPEED_FWD),
           ((dx + 20, 19), (dx + 4, 11), SPEED_REV), ((dx + 4, 11), (dx, 3), SPEED_REV), ((dx, 3), (dx, -3.8), SPEED_REV)]
    legs = [math.dist(a, b) / s * REAL_TO_MIN for a, b, s in pts]
    return legs[0], sum(legs)


EXIT_MIN = math.dist((0, -3.8), (0, 12)) / SPEED_FWD * REAL_TO_MIN  # từ lúc rời cửa tới khi nhả cửa


class Warehouse:
    def __init__(self, env, code, docks, c, t, trips, start, cv, rng):
        self.env, self.code, self.n_docks, self.t, self.cv, self.rng = env, code, docks, t, cv, rng
        self.forks = simpy.Resource(env, capacity=c)
        self.door_free = [True] * docks
        self.queue = sorted(trips, key=lambda q: q['arrive'])
        self.arriving = 0
        self.entry_busy = False
        self.kick = env.event()
        self.rec = []          # từng chuyến
        self.waits = []        # thời gian chờ của lệnh
        self.start = start
        env.process(self.run())

    def poke(self):
        if not self.kick.triggered:
            self.kick.succeed()

    def service(self):
        if self.cv <= 0:
            return self.t
        k = 1 / self.cv ** 2
        return self.t * self.rng.gammavariate(k, 1 / k)

    def pick_door(self, q, initial):
        d = q['dock']
        if d is not None and d < self.n_docks and self.door_free[d]:
            return d
        if d is not None and d < self.n_docks and not initial:
            return None   # chờ đúng cửa chỉ định
        for i, f in enumerate(self.door_free):
            if f:
                return i
        return None

    def run(self):
        env = self.env
        # trạng thái đầu ca: các chuyến đã đến trước giờ bắt đầu đã nằm sẵn ở cửa
        for q in list(self.queue):
            if q['arrive'] > self.start:
                break
            d = self.pick_door(q, True)
            if d is None:
                break
            self.queue.remove(q)
            self.door_free[d] = False
            env.process(self.truck(q, d, env.now, docked_now=True))
        wake_at = None
        while True:
            # tìm chuyến đầu hàng đợi có thể vào
            if not self.entry_busy and self.arriving < 2:
                for q in self.queue:
                    if q['arrive'] > env.now + 1e-9:
                        break
                    d = q['dock']
                    if d is not None and d < self.n_docks:
                        if not self.door_free[d]:
                            continue
                    else:
                        d = next((i for i, f in enumerate(self.door_free) if f), None)
                        if d is None:
                            break
                    self.queue.remove(q)
                    self.door_free[d] = False
                    self.arriving += 1
                    self.entry_busy = True
                    env.process(self.truck(q, d, env.now, docked_now=False))
                    break
            nxt = [q['arrive'] for q in self.queue if q['arrive'] > env.now + 1e-9]
            self.kick = env.event()
            evs = [self.kick]
            if nxt:
                evs.append(env.timeout(min(nxt) - env.now))
            yield simpy.AnyOf(env, evs)

    def truck(self, q, d, t_spawn, docked_now):
        env = self.env
        dx = dock_x(d, self.n_docks)
        if docked_now:
            t_docked = env.now
            gate = q['arrive']
        else:
            leg1, total = path_times(dx)
            gate = t_spawn
            yield env.timeout(leg1)
            self.entry_busy = False
            self.poke()
            yield env.timeout(total - leg1)
            self.arriving -= 1
            t_docked = env.now
            self.poke()
        done = [env.process(self.pallet()) for _ in range(q['pallets'])]
        yield simpy.AllOf(env, done)
        t_done = env.now
        self.rec.append({'ontime': t_done <= q['deadline'], 'gate': gate - q['arrive'], 'dock': t_done - t_docked, 'pallets': q['pallets']})
        yield env.timeout(EXIT_MIN)
        self.door_free[d] = True
        self.poke()

    def pallet(self):
        t0 = self.env.now
        with self.forks.request() as r:
            yield r
            self.waits.append(self.env.now - t0)
            yield self.env.timeout(self.service())


def run(seed, params, forklifts=None, cv=0.0, docks=None):
    import random
    trips = json.load(open(RES + f'inputs/seed_{seed}.json'))
    rng = random.Random(seed * 7919 + 13)
    env = simpy.Environment(initial_time=params['start'])
    whs = []
    for w in params['whs']:
        c = forklifts if forklifts else w['c']
        nd = docks.get(w['code'], w['docks']) if docks else w['docks']
        whs.append(Warehouse(env, w['code'], nd, c, w['t'], [x for x in trips if x['wh'] == w['code']], params['start'], cv, rng))
    env.run()
    out = []
    for w in whs:
        n = len(w.rec)
        out.append({'code': w.code, 'ontime': sum(r['ontime'] for r in w.rec) / n * 100, 'gate': st.mean(r['gate'] for r in w.rec),
                    'dock': st.mean(r['dock'] for r in w.rec), 'wq': st.mean(w.waits)})
    return out


if __name__ == '__main__':
    ap = argparse.ArgumentParser()
    ap.add_argument('--cv', type=float, default=0.0)
    ap.add_argument('--forklifts', type=int, default=None)
    ap.add_argument('--out', default=None)
    a = ap.parse_args()
    params = json.load(open(RES + 'inputs/params.json'))
    runs = [run(s, params, a.forklifts, a.cv) for s in range(1, 21)]
    summ = []
    for i, w in enumerate(params['whs']):
        row = {'code': w['code']}
        for k in ('ontime', 'gate', 'dock', 'wq'):
            v = [r[i][k] for r in runs]
            row[k] = {'mean': st.mean(v), 'sd': st.stdev(v)}
        summ.append(row)
    print(json.dumps(summ, indent=1, ensure_ascii=False))
    if a.out:
        json.dump({'summary': summ, 'runs': runs}, open(a.out, 'w'), ensure_ascii=False)
