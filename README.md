# KhoSim 3D

Ứng dụng web mô phỏng 3D hoạt động nhập, lưu và xuất kho, chạy theo dữ liệu Excel. Dùng trong giảng dạy logistics: người học thấy xe tải vào cổng, chờ cửa bãi, xe nâng bốc dỡ pallet lên kệ hoặc xuống xe, kèm các chỉ số vận hành cập nhật theo thời gian.

Ngoài ứng dụng, kho lưu trữ còn có bộ công cụ chạy mô phỏng không giao diện, mô hình SimPy độc lập để đối chiếu và kết quả thực nghiệm (quét số xe nâng, kịch bản cao điểm, độ nhạy thời gian thao tác) để kiểm chứng và tái hiện các số liệu.

> **Trạng thái kho lưu trữ: riêng tư (private).**

**Tác giả:** Thiều Quang Trung · Email: [thieutrung@gmail.com](mailto:thieutrung@gmail.com)

**Giấy phép:** MIT — xem tệp [LICENSE](LICENSE).

## Mục lục

1. [Tính năng](#tính-năng)
2. [Cấu trúc thư mục](#cấu-trúc-thư-mục)
3. [Chạy ứng dụng](#chạy-ứng-dụng)
4. [Dữ liệu đầu vào (Excel)](#dữ-liệu-đầu-vào-excel)
5. [Tái hiện số liệu của bài báo](#tái-hiện-số-liệu-của-bài-báo)
6. [Định nghĩa các chỉ số](#định-nghĩa-các-chỉ-số)
7. [Giới hạn và lưu ý](#giới-hạn-và-lưu-ý)

## Tính năng

- **Cảnh 3D của kho** (three.js): cổng, bãi xe, cửa bãi, dãy kệ, xe tải và xe nâng chuyển động theo lịch.
- **Nhiều kho trong một tệp dữ liệu**: chọn kho trên thanh trên cùng. Dữ liệu mẫu có ba kho: Thủ Đức (KTD), Bình Dương (KBD) và kho lạnh Cát Lái (KCL).
- **Điều khiển mô phỏng**: tạm dừng, đổi tốc độ, phóng to/thu nhỏ, đặt lại góc nhìn, camera bám theo xe.
- **Các bảng thông tin** mở từ thanh bên: Danh sách chuyến, Chi tiết, Chỉ số kho, Tiến trình chuyến hàng, Nhãn xe tải, Dữ liệu Excel (nạp tệp, kiểm tra dữ liệu, xem cấu trúc).
- **Nạp dữ liệu riêng**: chọn tệp hoặc kéo thả tệp Excel vào trang; dữ liệu mới thay cho dữ liệu đang chạy.
- **Giao diện sáng/tối** theo cài đặt hệ thống; dùng được trên điện thoại.
- **Một tệp HTML duy nhất**, không cần máy chủ hay cài đặt.

## Cấu trúc thư mục

```text
KhoSim3D/
├── WMS_Sim_3D.html              # Ứng dụng (toàn bộ giao diện và lõi mô phỏng)
├── WMS_Sim_3D_du_lieu_mau.xlsx  # Dữ liệu mẫu ba kho
├── run_all.sh                   # Chạy lại toàn bộ thực nghiệm của bài báo
├── headless/                    # Chạy lõi mô phỏng không giao diện bằng Node.js
├── simpy_check/                 # Mô hình SimPy độc lập để đối chiếu
├── figures/                     # Script vẽ và ảnh Hình 5, Hình 6
├── results/                     # Kết quả đã chạy và đầu vào cho SimPy
├── LICENSE
└── README.md
```

## Chạy ứng dụng

1. Mở `WMS_Sim_3D.html` bằng trình duyệt hiện đại (Chrome, Edge, Firefox, Safari).
2. Máy cần có Internet: trang tải three.js và SheetJS từ CDN.
3. Ứng dụng nạp sẵn dữ liệu mẫu và bắt đầu chạy ngay.

Để dùng dữ liệu riêng: sao chép `WMS_Sim_3D_du_lieu_mau.xlsx`, sửa theo cấu trúc ở mục dưới, rồi nạp tệp trong bảng **Dữ liệu Excel** hoặc kéo thả tệp vào trang. Bảng này cũng báo lỗi dữ liệu nếu có.

## Dữ liệu đầu vào (Excel)

Tệp gồm sáu sheet. Tên sheet và tên cột viết hoa hay có dấu đều được. Cột **in đậm** là bắt buộc.

| Sheet | Cột |
|---|---|
| Kho (bắt buộc) | **Mã kho**, **Tên kho**, Loại kho (Khô/Lạnh), Mô tả, Số cửa bãi (1–7), Số xe nâng (1–6), Tỷ lệ lấp đầy ban đầu (%) |
| Chuyến xe | **Mã kho**, **Mã xe**, **Loại** (Nhập/Xuất), **Mã hàng**, **Số pallet**, **Giờ đến**, Hạn rời cửa, Cửa bãi, Biển số, Nhà vận tải, Tài xế, Nơi đi/đến, Số chứng từ, Số lô |
| Hàng hóa | **Mã hàng**, **Tên hàng**, Loại kho, KL pallet tối thiểu (kg), KL pallet tối đa (kg), Màu hiển thị |
| Tồn kho | **Mã kho**, **Vị trí**, **Mã hàng**, Số lô, Khối lượng (kg), Ngày nhập |
| Nhà vận tải | **Tên nhà vận tải**, Màu nhận diện (#RRGGBB) |
| Cấu hình | Hai cột Tham số và Giá trị: Giờ bắt đầu ca, Ngày mô phỏng, Lặp lại lịch xe (Có/Không), Tốc độ ban đầu (0, 1, 2, 4) |

Quy ước:

- Giờ ghi dạng `hh:mm`, ngày dạng `dd/mm/yyyy`.
- Vị trí kệ dạng `A-01-1`: dãy A–C, khoang 01–20, tầng 1–3.

## Tái hiện số liệu của bài báo

### Yêu cầu

- Node.js 18 trở lên.
- Python 3 có `simpy` và `matplotlib` (`pip install simpy matplotlib`).

### Chạy

```bash
./run_all.sh
```

Toàn bộ mất khoảng 1 phút. Script lần lượt:

1. Cài gói `xlsx` cho `headless/`.
2. Trích lõi mô phỏng từ `WMS_Sim_3D.html` thành `headless/core.mjs` và `headless/core_patched.mjs` (hai tệp sinh ra, không đưa vào git).
3. Chạy các thực nghiệm (Bảng 3, 5, 6; dữ liệu cho Hình 5, 6) và ghi `results/results.json`.
4. Tính phân vị 90 của thời gian chờ ngoài cổng (`results/extra.json`).
5. Chạy mô hình SimPy (cột SimPy của Bảng 4, `results/simpy_base.json`) và các mức CV_s 0,25; 0,5; 1.
6. Vẽ `figures/hinh5.png` và `figures/hinh6.png`.

### Thành phần

| Tệp | Nội dung |
|---|---|
| `headless/extract.mjs` | Trích nguyên văn phần đọc Excel và lõi mô phỏng từ tệp HTML thành mô-đun Node.js. Tùy chọn `--patch` thêm hệ số nhân thời gian thao tác cho thí nghiệm CV_s (hệ số bằng 1 thì hành vi không đổi). |
| `headless/harness.mjs` | Chạy một lần mô phỏng: dịch giờ đến ±10 phút theo hạt giống, đo tỷ lệ đúng hạn, thời gian chờ ngoài cổng, thời gian ở cửa, thời gian chờ lệnh, hệ số sử dụng. |
| `headless/experiments.mjs` | Cấu hình gốc, quét 1–6 xe nâng, kịch bản cao điểm, độ nhạy CV_s. 20 lần lặp, hạt giống 1…20. |
| `headless/extra.mjs` | Chỉ số bổ sung (phân vị 90 thời gian chờ ngoài cổng). |
| `simpy_check/simpy_model.py` | Mô hình SimPy độc lập (sự kiện rời rạc) đối chiếu động học hàng đợi. Dùng cùng lịch xe đã dịch giờ ở `results/inputs/`. Tham số: `--cv`, `--forklifts`, `--out`. |
| `figures/make_figures.py` | Vẽ Hình 5 và Hình 6 từ `results/results.json`. |

### Kết quả có sẵn trong `results/`

| Tệp | Nội dung |
|---|---|
| `results.json` | Kết quả chính: cấu hình gốc (`base`), quét số xe nâng (`sweep`), cao điểm (`peak`), độ nhạy CV_s (`cv`), tốc độ đến λ của từng kho. |
| `khosim_base_per_seed.json` | Kết quả cấu hình gốc theo từng hạt giống. |
| `simpy_base.json` | Kết quả mô hình SimPy cho cấu hình gốc. |
| `extra.json` | Chỉ số bổ sung. |
| `inputs/` | Lịch xe đã dịch giờ cho từng hạt giống (`seed_1.json` … `seed_20.json`) và tham số kho (`params.json`). |

## Định nghĩa các chỉ số

- **Tỷ lệ đúng hạn**: số chuyến bốc dỡ xong trước hạn rời cửa chia tổng số chuyến.
- **Thời gian chờ ngoài cổng**: từ giờ hẹn (sau khi dịch) đến lúc xe qua cổng.
- **Thời gian ở cửa**: từ lúc xe cập cửa đến lúc bốc dỡ xong.
- **Thời gian chờ lệnh**: từ lúc lệnh bốc dỡ được tạo (xe cập cửa) đến lúc xe nâng nhận lệnh.
- **t**: thời gian bận trung bình của xe nâng cho một pallet (di chuyển, nâng hạ).
- **ρ mô phỏng**: tổng thời gian bận chia (số xe nâng × khoảng thời gian từ lệnh đầu đến lệnh cuối).
- **Kịch bản cao điểm**: khoảng cách từ giờ bắt đầu ca (07:30) đến giờ đến của từng chuyến giảm còn một nửa, giữ nguyên hạn rời cửa tính từ giờ đến.

## Giới hạn và lưu ý

- Lõi mô phỏng tiến theo bước thời gian cố định 0,05 s thực (0,75 s mô phỏng), không phải mô phỏng sự kiện rời rạc.
- Vận tốc, thời gian nâng hạ và mặt bằng là tham số danh nghĩa, chưa hiệu chuẩn với kho thật.
- Chỉ giờ đến được dịch ngẫu nhiên giữa các lần lặp; bố trí hàng ban đầu và bộ sinh số ngẫu nhiên của kho cố định theo mã kho.
- Mô hình SimPy không tái hiện hình học kệ; t lấy từ phép đo của KhoSim 3D, nên phép đối chiếu chỉ kiểm chứng động học hàng đợi.
- Ứng dụng cần Internet để tải thư viện từ CDN; không chạy ngoại tuyến.
