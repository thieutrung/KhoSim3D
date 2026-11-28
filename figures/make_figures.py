"""Vẽ Hình 5 và Hình 6 từ results/results.json. Chạy: python3 make_figures.py"""
import json, os
import matplotlib; matplotlib.use('Agg')
import matplotlib.pyplot as plt
from matplotlib import font_manager as fm
HERE = os.path.dirname(os.path.abspath(__file__))
r = json.load(open(HERE + '/../results/results.json'))
for f in ('Liberation Serif', 'Times New Roman', 'DejaVu Serif'):
    if any(f == x.name for x in fm.fontManager.ttflist):
        plt.rcParams['font.family'] = f; break
plt.rcParams.update({'font.size': 15, 'axes.spines.top': False, 'axes.spines.right': False})
names = ['Kho Thủ Đức (21 chuyến, 182 pallet)', 'Kho Bình Dương (20 chuyến, 171 pallet)', 'Kho lạnh Cát Lái (14 chuyến, 98 pallet)']
col = ['#1f4e79', '#c55a11', '#548235']; mk = ['o', 's', '^']

fig, ax = plt.subplots(1, 2, figsize=(13.8, 5.4))
ks = [str(k) for k in range(1, 7)]
for i in range(3):
    for a, key in ((ax[0], 'ontime'), (ax[1], 'dock')):
        m = [r['sweep'][k][key][i]['mean'] for k in ks]; s = [r['sweep'][k][key][i]['sd'] for k in ks]
        a.errorbar(range(1, 7), m, yerr=s, color=col[i], marker=mk[i], ms=9, lw=2.4, capsize=4, label=names[i])
ax[0].set_title('(a) Tỷ lệ đúng hạn'); ax[0].set_ylabel('Tỷ lệ chuyến đúng hạn (%)')
ax[1].set_title('(b) Thời gian xe nằm ở cửa bãi'); ax[1].set_ylabel('Thời gian xe nằm ở cửa bãi (phút)')
for a in ax: a.set_xlabel('Số xe nâng mỗi kho'); a.grid(axis='y', color='#e5e5e5'); a.set_axisbelow(True)
h, l = ax[0].get_legend_handles_labels(); fig.legend(h, l, loc='lower center', ncol=3, frameon=False, fontsize=13)
fig.tight_layout(rect=(0, 0.08, 1, 1)); fig.savefig(HERE + '/hinh5.png', dpi=200); plt.close(fig)

fig, ax = plt.subplots(1, 2, figsize=(13.8, 5.4))
sc = ['Giữ nguyên', '+1 xe nâng', '+2 xe nâng', 'Bớt cửa (3,3,2)']
lab = ['Cao điểm, giữ nguyên', 'Thêm 1 xe nâng', 'Thêm 2 xe nâng', 'Bớt cửa bãi (còn 3, 3, 2 cửa)']
cc = ['#808080', '#9dc3e6', '#2e75b6', '#f4b183']
for a, key in ((ax[0], 'ontime'), (ax[1], 'gate')):
    for j, s in enumerate(sc):
        x = [i + (j - 1.5) * 0.2 for i in range(3)]
        a.bar(x, [r['peak'][s][key][i]['mean'] for i in range(3)], 0.2, yerr=[r['peak'][s][key][i]['sd'] for i in range(3)],
              color=cc[j], error_kw=dict(capsize=3, lw=2), label=lab[j])
    a.set_xticks(range(3)); a.set_xticklabels(['Thủ Đức', 'Bình Dương', 'Cát Lái (lạnh)']); a.grid(axis='y', color='#e5e5e5'); a.set_axisbelow(True)
ax[0].set_title('(a) Tỷ lệ đúng hạn'); ax[0].set_ylabel('Tỷ lệ chuyến đúng hạn (%)')
ax[1].set_title('(b) Thời gian chờ trung bình ngoài cổng'); ax[1].set_ylabel('Thời gian chờ ngoài cổng (phút)')
h, l = ax[0].get_legend_handles_labels(); fig.legend(h, l, loc='lower center', ncol=4, frameon=False, fontsize=13)
fig.tight_layout(rect=(0, 0.08, 1, 1)); fig.savefig(HERE + '/hinh6.png', dpi=200); plt.close(fig)
