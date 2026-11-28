# KhoSim 3D — Mô phỏng 3D quy trình kho vận

KhoSim 3D là một trang web mô phỏng hoạt động của kho hàng dưới dạng 3D: xe tải đến theo lịch, vào cổng, lùi vào cửa bãi; xe nâng dỡ hàng lên kệ (hàng nhập) hoặc lấy hàng từ kệ xếp lên xe (hàng xuất); rồi xe rời kho. Các chỉ số như tồn kho, số xe trong bãi, tỷ lệ chuyến đúng hạn được cập nhật liên tục trong lúc mô phỏng chạy.

Toàn bộ dữ liệu (kho, hàng hóa, lịch xe, tồn kho) lấy từ **một file Excel**, nên giảng viên và sinh viên có thể tự tạo tình huống mà không cần biết lập trình.

**Tác giả:** Thiều Quang Trung · Email: [thieutrung@gmail.com](mailto:thieutrung@gmail.com)

**Giấy phép:** MIT — được tự do sử dụng, sửa đổi, chia sẻ, chỉ cần giữ ghi công tác giả (xem [LICENSE](LICENSE)).

---

## Dành cho ai?

| Đối tượng | Dùng để |
|---|---|
| **Giảng viên** Logistics, Quản trị chuỗi cung ứng, Thương mại điện tử | Minh họa trực quan quy trình nhập – lưu – xuất kho trên lớp; tạo bài tập tình huống bằng file Excel; cho sinh viên so sánh các phương án vận hành. |
| **Sinh viên** | Quan sát dòng hàng và dòng xe trong kho; hiểu vì sao xe phải chờ, vì sao chuyến bị trễ; tự thử thay đổi số xe nâng, số cửa bãi, lịch xe và xem kết quả. |
| **Người làm thực tế, người tự học** | Hình dung nhanh cách một kho vận hành và các yếu tố ảnh hưởng đến năng lực xử lý. |

## Bắt đầu trong 1 phút

1. Tải file **`WMS_Sim_3D.html`** về máy (trên GitHub: bấm vào file → nút **Download raw file**).
2. Nhấp đúp để mở bằng trình duyệt (Chrome, Edge, Firefox hoặc Safari). Máy cần **có Internet**.
3. Trang tự nạp **dữ liệu mẫu** gồm ba kho và bắt đầu chạy ngay.

Không cần cài đặt, không cần tài khoản. Dùng được cả trên điện thoại và máy tính bảng.

## Những gì bạn nhìn thấy

### Cảnh 3D

Mỗi kho gồm cổng, bãi đỗ xe tải, các **cửa bãi** (dock) để xe lùi vào bốc/dỡ hàng, các **dãy kệ** chứa pallet và các **xe nâng**. Màu của pallet thể hiện loại hàng; màu của xe tải thể hiện nhà vận tải.

### Hành trình của một chuyến xe

```text
Đến cổng → Vào bãi → Chờ cửa trống → Lùi vào cửa → Dỡ hàng (nhập) / Bốc hàng (xuất) → Rời kho
```

Xe nâng nhận lệnh, chạy đến cửa hoặc đến kệ, nâng – hạ từng pallet. Khi xe nâng bận hết, lệnh phải chờ; khi cửa bãi đầy, xe tải phải chờ ngoài bãi. Đây chính là chỗ người học thấy được **điểm nghẽn** của kho.

### Thanh trên cùng

- **Chọn kho** cần xem (dữ liệu mẫu có Kho Thủ Đức, Kho Bình Dương và Kho lạnh Cát Lái).
- **Đồng hồ mô phỏng** hiển thị giờ trong ca làm việc.
- **Tốc độ**: tạm dừng, 1×, 2×, 4×.

### Các bảng thông tin (mở từ thanh bên)

| Bảng | Nội dung |
|---|---|
| **Chỉ số** | Tồn kho (số vị trí đang có hàng / tổng vị trí), số xe trong bãi (nhập, xuất), số chuyến đã xong, tỷ lệ đúng hạn; trạng thái cửa bãi, xe tải, xe nâng. |
| **Danh sách** | Lịch xe của kho đang chọn. |
| **Chuyến** | Tiến trình từng bước của chuyến hàng đang chọn. |
| **Chi tiết** | Thông tin chi tiết của đối tượng đang chọn. |
| **Nhãn** | Bật/tắt nhãn trên xe tải (tất cả xe, xe đang chạy hoặc xe đang chọn; nội dung tối thiểu hoặc đầy đủ). |
| **Dữ liệu** | Nạp file Excel của bạn, quay về dữ liệu mẫu, kiểm tra lỗi dữ liệu, xem hướng dẫn cấu trúc file. |

Ngoài ra có các nút phóng to, thu nhỏ, đặt lại góc nhìn và **camera bám theo xe**. Dùng chuột (hoặc ngón tay) để xoay, kéo, phóng cảnh 3D.

## Dùng dữ liệu của riêng bạn

1. Tải file mẫu **`WMS_Sim_3D_du_lieu_mau.xlsx`** và mở bằng Excel (hoặc Google Sheets, LibreOffice).
2. Sửa dữ liệu theo nhu cầu, giữ nguyên tên các sheet và tên cột.
3. Trong trang web, mở bảng **Dữ liệu** → **Chọn file Excel**, hoặc **kéo thả file vào bất kỳ đâu trên trang**.
4. Nếu file có lỗi, bảng **Dữ liệu** sẽ chỉ ra chỗ cần sửa.

> File được đọc ngay trong trình duyệt của bạn, **không gửi lên máy chủ nào**.

### Cấu trúc file Excel

File có sáu sheet. Cột **in đậm** là bắt buộc; tên sheet, tên cột viết hoa hay có dấu đều được.

| Sheet | Ý nghĩa | Các cột |
|---|---|---|
| **Kho** (bắt buộc) | Danh sách kho và nguồn lực | **Mã kho**, **Tên kho**, Loại kho (Khô/Lạnh), Mô tả, Số cửa bãi (1–7), Số xe nâng (1–6), Tỷ lệ lấp đầy ban đầu (%) |
| **Chuyến xe** | Lịch xe nhập/xuất trong ca | **Mã kho**, **Mã xe**, **Loại** (Nhập/Xuất), **Mã hàng**, **Số pallet**, **Giờ đến**, Hạn rời cửa, Cửa bãi, Biển số, Nhà vận tải, Tài xế, Nơi đi/đến, Số chứng từ, Số lô |
| **Hàng hóa** | Danh mục mặt hàng | **Mã hàng**, **Tên hàng**, Loại kho, KL pallet tối thiểu (kg), KL pallet tối đa (kg), Màu hiển thị |
| **Tồn kho** | Hàng đang có trên kệ lúc bắt đầu | **Mã kho**, **Vị trí**, **Mã hàng**, Số lô, Khối lượng (kg), Ngày nhập |
| **Nhà vận tải** | Đơn vị vận chuyển | **Tên nhà vận tải**, Màu nhận diện (#RRGGBB) |
| **Cấu hình** | Thiết lập chung (cột Tham số – Giá trị) | Giờ bắt đầu ca, Ngày mô phỏng, Lặp lại lịch xe (Có/Không), Tốc độ ban đầu (0, 1, 2, 4) |

Quy ước ghi:

- Giờ dạng `hh:mm` (ví dụ `08:15`), ngày dạng `dd/mm/yyyy`.
- Vị trí kệ dạng `A-01-1`: **dãy** A–C, **khoang** 01–20, **tầng** 1–3.

## Gợi ý bài tập trên lớp

Mỗi bài: sửa file Excel → nạp lại → quan sát cảnh 3D và bảng **Chỉ số** → so sánh với cấu hình ban đầu.

1. **Thiếu hay thừa xe nâng?** Giảm *Số xe nâng* của một kho xuống 1, rồi tăng lên 5. Tỷ lệ đúng hạn và hàng chờ ở cửa bãi thay đổi thế nào? Từ bao nhiêu xe nâng thì thêm xe không còn cải thiện đáng kể?
2. **Giờ cao điểm.** Dồn *Giờ đến* của nhiều chuyến vào cùng một khung giờ. Điểm nghẽn xuất hiện ở đâu: ngoài cổng, ở cửa bãi hay ở xe nâng?
3. **Thêm cửa bãi có giải quyết được không?** Tăng *Số cửa bãi* nhưng giữ nguyên số xe nâng. Kết quả có tốt lên không? Vì sao?
4. **Kho khô và kho lạnh.** So sánh hoạt động của kho khô và kho lạnh trong dữ liệu mẫu (số chuyến, số pallet, nguồn lực).
5. **Kho đầy.** Tăng *Tỷ lệ lấp đầy ban đầu* lên cao. Hàng nhập còn chỗ cất không?
6. **Thương mại điện tử.** Tạo lịch nhiều chuyến xuất nhỏ (ít pallet), đến dày đặc, hạn rời cửa ngắn — mô phỏng mùa khuyến mại. Kho cần thêm nguồn lực gì?

Câu hỏi thảo luận: *tỷ lệ đúng hạn* phụ thuộc vào những yếu tố nào? Nhà quản lý kho nên ưu tiên đầu tư vào đâu?

## Giải thích các chỉ số

| Chỉ số | Ý nghĩa |
|---|---|
| **Tồn kho** | Số vị trí kệ đang có hàng trên tổng số vị trí. |
| **Xe trong bãi** | Số xe tải đang ở trong kho, chia theo nhập và xuất. |
| **Chuyến xong** | Số chuyến đã bốc/dỡ xong và số chuyến còn lại trong lịch. |
| **Tỷ lệ đúng hạn** | Số chuyến bốc/dỡ xong trước *Hạn rời cửa* chia cho tổng số chuyến. |
| **Thời gian chờ ngoài cổng** | Từ giờ hẹn đến lúc xe qua cổng. |
| **Thời gian ở cửa** | Từ lúc xe cập cửa đến lúc bốc/dỡ xong. |
| **Thời gian chờ lệnh** | Từ lúc có lệnh bốc/dỡ (xe cập cửa) đến lúc có xe nâng nhận lệnh. |
| **Hệ số sử dụng xe nâng** | Tỷ lệ thời gian xe nâng bận làm việc. Gần 100% nghĩa là xe nâng đang quá tải. |

Bốn chỉ số đầu hiển thị trên bảng **Chỉ số**; bốn chỉ số sau được đo trong phần thực nghiệm (xem Phần kỹ thuật).

## Câu hỏi thường gặp

**Trang trắng hoặc không hiện cảnh 3D?** Kiểm tra kết nối Internet (trang cần tải thư viện đồ họa), rồi tải lại trang. Nên dùng phiên bản trình duyệt mới.

**Có dùng được khi không có Internet không?** Hiện chưa; trang cần Internet để tải thư viện khi mở.

**Dữ liệu của tôi có bị gửi đi đâu không?** Không. File Excel chỉ được đọc trong trình duyệt trên máy bạn.

**Muốn quay lại dữ liệu ban đầu?** Mở bảng **Dữ liệu** → **Dùng dữ liệu mẫu**.

**Số liệu có giống kho thật không?** Không hoàn toàn. Tốc độ xe, thời gian nâng hạ và mặt bằng kho là giá trị giả định phục vụ giảng dạy, chưa được hiệu chỉnh theo một kho thật cụ thể. Ứng dụng phù hợp để hiểu **xu hướng và quan hệ nhân quả**, không dùng để thiết kế kho thật.

## Giới hạn

- Mỗi kho có tối đa 3 dãy kệ × 20 khoang × 3 tầng (180 vị trí), 1–7 cửa bãi, 1–6 xe nâng.
- Mô phỏng chạy theo bước thời gian nhỏ cố định, không phải mô hình sự kiện rời rạc.
- Cần Internet khi mở trang.

---

## Phần kỹ thuật (dành cho người muốn kiểm chứng kết quả)

Kho lưu trữ có kèm bộ công cụ chạy lõi mô phỏng không giao diện bằng Node.js, một mô hình **SimPy** (Python) độc lập để đối chiếu, và kết quả thực nghiệm đã chạy sẵn.

### Cấu trúc thư mục

```text
KhoSim3D/
├── WMS_Sim_3D.html              # Ứng dụng (toàn bộ giao diện và lõi mô phỏng)
├── WMS_Sim_3D_du_lieu_mau.xlsx  # Dữ liệu mẫu ba kho
├── run_all.sh                   # Chạy lại toàn bộ thực nghiệm
├── headless/                    # Chạy lõi mô phỏng bằng Node.js
├── simpy_check/                 # Mô hình SimPy để đối chiếu
├── figures/                     # Script vẽ biểu đồ và ảnh kết quả
└── results/                     # Kết quả đã chạy và đầu vào cho SimPy
```

### Chạy lại thực nghiệm

Yêu cầu: Node.js 18 trở lên; Python 3 có `simpy` và `matplotlib` (`pip install simpy matplotlib`).

```bash
./run_all.sh
```

Mất khoảng 1 phút. Script trích lõi mô phỏng từ file HTML, chạy 20 lần lặp (hạt giống 1…20, giờ đến dịch ngẫu nhiên ±10 phút) cho các kịch bản: cấu hình gốc, quét 1–6 xe nâng, cao điểm (khoảng cách từ đầu ca đến giờ đến giảm một nửa), độ nhạy theo hệ số biến thiên thời gian thao tác (CV_s); sau đó chạy mô hình SimPy và vẽ biểu đồ.

| Tệp | Nội dung |
|---|---|
| `headless/extract.mjs` | Trích nguyên văn phần đọc Excel và lõi mô phỏng thành mô-đun Node.js (`--patch` thêm hệ số nhân thời gian thao tác). |
| `headless/harness.mjs` | Chạy một lần mô phỏng và đo các chỉ số. |
| `headless/experiments.mjs` | Chạy toàn bộ kịch bản, ghi `results/results.json`. |
| `headless/extra.mjs` | Phân vị 90 thời gian chờ ngoài cổng (`results/extra.json`). |
| `simpy_check/simpy_model.py` | Mô hình SimPy đối chiếu động học hàng đợi (tham số `--cv`, `--forklifts`, `--out`). Không tái hiện hình học kệ; thời gian thao tác mỗi pallet lấy từ KhoSim 3D. |
| `figures/make_figures.py` | Vẽ `hinh5.png`, `hinh6.png` từ kết quả. |
| `results/` | `results.json` (các kịch bản), `khosim_base_per_seed.json`, `simpy_base.json`, `extra.json`, `inputs/` (lịch xe theo từng hạt giống và tham số kho). |

Ghi chú kỹ thuật: lõi mô phỏng tiến theo bước 0,05 s thực (0,75 s mô phỏng). Giữa các lần lặp chỉ giờ đến thay đổi; bố trí hàng ban đầu cố định theo mã kho. Hệ số sử dụng mô phỏng ρ = tổng thời gian bận ÷ (số xe nâng × khoảng thời gian từ lệnh đầu đến lệnh cuối).
