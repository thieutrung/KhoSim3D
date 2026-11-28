#!/usr/bin/env bash
# Tái hiện toàn bộ số liệu của bài báo (khoảng 1 phút). Cần Node.js >= 18 và Python 3 có simpy, matplotlib.
set -e
cd "$(dirname "$0")/headless"
npm install --silent
node extract.mjs && node extract.mjs --patch      # trích lõi mô phỏng từ ../WMS_Sim_3D.html
node experiments.mjs                                # Bảng 3, 5, 6; Hình 5, 6; ghi results/results.json
node extra.mjs                                      # phân vị 90 thời gian chờ ngoài cổng
cd ../simpy_check
python3 simpy_model.py --out ../results/simpy_base.json   # Bảng 4 (cột SimPy)
for cv in 0.25 0.5 1; do python3 simpy_model.py --cv $cv > /dev/null; done
cd ../figures && python3 make_figures.py            # hinh5.png, hinh6.png
