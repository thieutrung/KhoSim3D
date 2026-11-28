# KhoSim 3D

Ứng dụng web mô phỏng 3D hoạt động nhập, lưu và xuất kho, chạy theo dữ liệu Excel. Dùng trong giảng dạy logistics. Đi kèm bài báo "Mô hình số 3D kho vận dựa trên dữ liệu phục vụ giảng dạy logistics: phát triển có AI hỗ trợ và thực nghiệm kịch bản" (AI4Industry 2026).

> **Trạng thái kho lưu trữ: riêng tư (private).** Tác giả duyệt xong mới chuyển sang công khai (Settings → General → Danger Zone → Change visibility). Chưa có giấy phép; chọn giấy phép trước khi công khai.

## Chạy ứng dụng

Mở `WMS_Sim_3D.html` bằng trình duyệt có Internet (tải three.js và SheetJS từ CDN). Ứng dụng nạp sẵn dữ liệu mẫu. Để dùng dữ liệu riêng, sửa `WMS_Sim_3D_du_lieu_mau.xlsx` theo cấu trúc các sheet Kho, Hàng hóa, Nhà vận tải, Chuyến xe, Tồn kho, Cấu hình rồi nạp lại tệp trong giao diện.

## Tái hiện số liệu của bài báo

Cần Node.js 18 trở lên, Python 3 với `simpy` và `matplotlib`.

```bash
./run_all.sh
```

| Thư mục | Nội dung |
|---|---|
| `headless/extract.mjs` | Trích nguyên văn phần đọc Excel và lõi mô phỏng từ tệp HTML thành mô-đun Node.js. Tùy chọn `--patch` thêm hệ số nhân thời gian thao tác cho thí nghiệm CV_s (hệ số bằng 1 thì hành vi không đổi). |
| `headless/harness.mjs` | Chạy một lần mô phỏng: dịch giờ đến ±10 phút theo hạt giống, đo tỷ lệ đúng hạn, thời gian chờ ngoài cổng, thời gian ở cửa, thời gian chờ lệnh, hệ số sử dụng. |
| `headless/experiments.mjs` | Cấu hình gốc, quét 1–6 xe nâng, kịch bản cao điểm, độ nhạy CV_s. 20 lần lặp, hạt giống 1…20. |
| `simpy_check/simpy_model.py` | Mô hình SimPy độc lập (sự kiện rời rạc) đối chiếu động học hàng đợi. Dùng cùng lịch xe đã dịch giờ ở `results/inputs/`. |
| `figures/make_figures.py` | Vẽ Hình 5 và Hình 6. |
| `results/` | Kết quả đã chạy (`results.json`, `simpy_base.json`) và đầu vào cho SimPy. |

## Định nghĩa các chỉ số

- Tỷ lệ đúng hạn: số chuyến bốc dỡ xong trước hạn rời cửa chia tổng số chuyến.
- Thời gian chờ ngoài cổng: từ giờ hẹn (sau khi dịch) đến lúc xe qua cổng.
- Thời gian ở cửa: từ lúc xe cập cửa đến lúc bốc dỡ xong.
- Thời gian chờ lệnh: từ lúc lệnh bốc dỡ được tạo (xe cập cửa) đến lúc xe nâng nhận lệnh.
- t: thời gian bận trung bình của xe nâng cho một pallet (di chuyển, nâng hạ). ρ mô phỏng: tổng thời gian bận chia (số xe nâng × khoảng thời gian từ lệnh đầu đến lệnh cuối).
- Kịch bản cao điểm: khoảng cách từ giờ bắt đầu ca (07:30) đến giờ đến của từng chuyến giảm còn một nửa, giữ nguyên hạn rời cửa tính từ giờ đến.

## Lưu ý

- Lõi mô phỏng tiến theo bước thời gian cố định 0,05 s thực (0,75 s mô phỏng), không phải mô phỏng sự kiện rời rạc.
- Vận tốc, thời gian nâng hạ và mặt bằng là tham số danh nghĩa, chưa hiệu chuẩn với kho thật.
- Chỉ giờ đến được dịch ngẫu nhiên giữa các lần lặp; bố trí hàng ban đầu và bộ sinh số ngẫu nhiên của kho cố định theo mã kho.
