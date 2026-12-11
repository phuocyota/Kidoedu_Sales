import { useEffect, useRef, type ComponentProps, type ReactNode } from 'react';
import { STOREFRONT_URL } from '../api';
import Icon from '../components/Icon';
import { ORDER_STATUS, PAYMENT_STATUS } from '../components/OrderList';
import './user-guide.css';

const topics = {
  'tong-quan': { number: 1, label: 'Tổng quan', title: 'Đăng nhập và xem tổng quan', icon: 'dashboard' },
  'them-khach': { number: 2, label: 'Thêm khách', title: 'Thêm khách hàng', icon: 'customerPlus' },
  'san-pham': { number: 3, label: 'Sản phẩm', title: 'Tìm và chia sẻ sản phẩm', icon: 'products' },
  'tao-don': { number: 4, label: 'Tạo đơn', title: 'Tạo đơn cho khách', icon: 'orders' },
  'theo-doi-don': { number: 5, label: 'Theo dõi đơn', title: 'Theo dõi đơn hàng', icon: 'search' },
  'khach-tu-dat': { number: 6, label: 'Khách tự đặt', title: 'Khách tự đặt hàng và cách tính KPI', icon: 'wallet' },
  'cau-hoi': { number: 7, label: 'Hỏi đáp', title: 'Câu hỏi thường gặp', icon: 'guide' },
} as const satisfies Record<string, { number: number; label: string; title: string; icon: ComponentProps<typeof Icon>['name'] }>;

const printHint = "Chọn 'Lưu dưới dạng PDF' khi hộp thoại in hiện ra";

function GuideCard({ id, tip, children }: { id: keyof typeof topics; tip?: ReactNode; children: ReactNode }) {
  const { number, title, icon } = topics[id];

  return (
    <section id={id} className="card guide-card" aria-labelledby={`${id}-title`} tabIndex={-1}>
      <h2 id={`${id}-title`}>
        <span className="icon-tile"><Icon name={icon} /></span>
        <span>{number}. {title}</span>
      </h2>
      {children}
      {tip && <p className="guide-tip"><strong>Mẹo.</strong> {tip}</p>}
    </section>
  );
}

export default function UserGuide() {
  const restorePrintTitle = useRef<(() => void) | null>(null);
  const date = new Intl.DateTimeFormat('vi-VN', { dateStyle: 'short' }).format(new Date());

  useEffect(() => {
    const target = document.getElementById(window.location.hash.slice(1));
    if (target?.classList.contains('guide-card')) target.scrollIntoView();
    else window.scrollTo(0, 0);
  }, []);

  useEffect(() => () => restorePrintTitle.current?.(), []);

  function printGuide() {
    if (restorePrintTitle.current) return;
    const title = document.title;
    function restoreTitle() {
      document.title = title;
      window.removeEventListener('afterprint', restoreTitle);
      restorePrintTitle.current = null;
    }

    restorePrintTitle.current = restoreTitle;
    window.addEventListener('afterprint', restoreTitle);
    document.title = 'Huong-dan-Kidoedu-Sales';
    window.print();
  }

  return (
    <article className="user-guide" aria-labelledby="guide-title">
      <header className="guide-hero">
        <div>
          <h1 id="guide-title">Hướng dẫn sử dụng Kênh bán hàng KIDO EDU</h1>
          <p className="guide-print-date">Ngày {date}</p>
        </div>
        <div className="guide-download">
          <button className="btn btn-accent" type="button" onClick={printGuide} aria-describedby="guide-print-hint">
            <Icon name="download" /> Tải xuống
          </button>
          <p id="guide-print-hint">{printHint}</p>
        </div>
      </header>

      <nav className="guide-toc" aria-label="Mục lục hướng dẫn">
        {Object.entries(topics).map(([id, { label }]) => (
          <a className="btn" key={id} href={`#${id}`}>{label}</a>
        ))}
      </nav>

      <GuideCard id="tong-quan" tip="Dùng nút Thêm khách hoặc Tạo đơn ngay trên Tổng quan để bắt đầu.">
        <ol>
          <li>Nhập <strong>Email hoặc tên đăng nhập</strong> và <strong>Mật khẩu</strong> của tài khoản sale, rồi bấm <strong>Đăng nhập</strong>.</li>
          <li>Mở <strong>Tổng quan</strong>. Dùng mũi tên hai bên ô tháng để xem kỳ cần theo dõi.</li>
          <li><strong>Doanh thu tháng</strong> là tổng tiền đơn hoàn thành. <strong>Đơn hoàn thành</strong> hiển thị số đơn hoàn thành trên tổng số đơn, bỏ qua đơn huỷ.</li>
          <li><strong>Khách mới</strong> là số khách được ghi nhận cho bạn trong tháng. <strong>Chờ hoàn thành</strong> là tổng tiền đơn chưa hoàn thành và chưa huỷ.</li>
        </ol>
      </GuideCard>

      <GuideCard id="them-khach" tip="Nếu báo “Khách này đã nằm trong danh sách của bạn”, tìm khách bằng SĐT trong mục Khách hàng.">
        <ol>
          <li>Vào <strong>Khách hàng</strong> và bấm <strong>Thêm khách</strong> (nút <strong>+</strong> trên điện thoại). Chọn <strong>Cá nhân</strong> hoặc <strong>Doanh nghiệp</strong>.</li>
          <li>Nhập <strong>Họ tên</strong> và <strong>Số điện thoại</strong>. Cả hai đều bắt buộc. Email có thể để trống.</li>
          <li>Với khách doanh nghiệp, nhập <strong>Mã số thuế</strong> và bấm <strong>Tra cứu</strong> để tự điền tên công ty và địa chỉ xuất hoá đơn khi tìm thấy. Kiểm tra lại hoặc điền tay rồi lưu.</li>
          <li>Nếu cần lưu sẵn nơi nhận hàng, bật <strong>Địa chỉ giao hàng</strong> và điền đầy đủ người nhận, SĐT và địa chỉ. Bấm <strong>Lưu</strong> để mở hồ sơ khách.</li>
        </ol>
        <p>Khách đã có tài khoản vẫn có thể được thêm nếu chưa từng đặt hàng và chưa thuộc sale nào. Nếu khách đã thuộc sale khác, hệ thống báo “Khách này đã được sale khác giới thiệu”. Nếu khách chưa có sale nhưng từng đặt hàng, hệ thống báo “Khách này đã mua hàng trước đó, không thể nhận làm khách giới thiệu”.</p>
      </GuideCard>

      <GuideCard id="san-pham" tip="Để lập đơn ngay từ trang chi tiết, bấm Tạo đơn với sản phẩm này rồi chọn phân loại nếu được hỏi.">
        <ol>
          <li>Vào <strong>Sản phẩm</strong>, nhập tên vào ô tìm hoặc chọn danh mục. Bấm <strong>Tất cả</strong> để bỏ lọc danh mục.</li>
          <li>Mở sản phẩm để xem ảnh, mô tả, giá bán và tồn kho theo từng phân loại.</li>
          <li>Bấm <strong>Sao chép link</strong> rồi dán vào Zalo, hoặc bấm <strong>Chia sẻ</strong> và chọn Zalo nếu thiết bị hỗ trợ. <strong>Sao chép thông tin</strong> lấy cả tên, giá từng phân loại và link.</li>
        </ol>
      </GuideCard>

      <GuideCard id="tao-don" tip="Khi thấy Tạo đơn thành công, bấm Sao chép thông tin đơn để gửi khách hoặc Xem đơn để theo dõi.">
        <p>Vào <strong>Đơn hàng</strong> → <strong>Tạo đơn</strong>. Từ hồ sơ khách vừa lưu, có thể bấm <strong>Tạo đơn ngay</strong>.</p>
        <ol>
          <li><strong>Khách hàng.</strong> Tìm và chọn khách trong danh sách của bạn theo tên, SĐT hoặc email.</li>
          <li><strong>Sản phẩm.</strong> Tìm theo tên hoặc mã vạch, bấm <strong>+</strong> ở đúng phân loại và chỉnh số lượng trong <strong>Giỏ hàng</strong>. Hệ thống tính giá bán, sale chỉ chỉnh được số lượng trong giỏ.</li>
          <li><strong>Giao hàng.</strong> Chọn địa chỉ đã lưu hoặc điền địa chỉ mới. Nếu đã có địa chỉ lưu sẵn, chọn <strong>Địa chỉ khác</strong> để nhập mới.</li>
          <li><strong>Thanh toán.</strong> Chọn một trong hai phương thức <strong>COD (thanh toán khi nhận hàng)</strong> hoặc <strong>Chuyển khoản (VietQR)</strong>.</li>
          <li><strong>Hoá đơn.</strong> Bật <strong>Xuất hoá đơn VAT</strong> nếu khách yêu cầu. Chọn thông tin đã lưu hoặc nhập thông tin mới.</li>
        </ol>
        <p>Kiểm tra giỏ hàng, địa chỉ và <strong>Tổng tạm tính</strong>, rồi bấm <strong>Tạo đơn</strong>.</p>
      </GuideCard>

      <GuideCard id="theo-doi-don" tip="Kiểm tra riêng hai cột Trạng thái và Thanh toán khi xác nhận tiến độ với khách.">
        <p>Mở <strong>Đơn hàng</strong>, chọn tháng đặt hàng, nhập mã đơn, tên khách hoặc SĐT rồi bấm <strong>Tìm</strong>.</p>
        <div className="guide-status">
          <div>
            <h3>Trạng thái đơn</h3>
            <dl>
              <dt>{ORDER_STATUS.Pending.label}</dt><dd>Đơn đang chờ được xác nhận.</dd>
              <dt>{ORDER_STATUS.Confirmed.label}</dt><dd>Đơn đã được xác nhận.</dd>
              <dt>{ORDER_STATUS.Shipping.label}</dt><dd>Đơn đang trên đường giao.</dd>
              <dt>{ORDER_STATUS.Completed.label}</dt><dd>Đơn đã hoàn tất.</dd>
              <dt>{ORDER_STATUS.Cancelled.label}</dt><dd>Đơn đã bị huỷ.</dd>
            </dl>
          </div>
          <div>
            <h3>Trạng thái thanh toán</h3>
            <dl>
              <dt>{PAYMENT_STATUS.Pending.label}</dt><dd>Chưa ghi nhận thanh toán.</dd>
              <dt>{PAYMENT_STATUS.Paid.label}</dt><dd>Đã ghi nhận thanh toán.</dd>
              <dt>{PAYMENT_STATUS.Failed.label}</dt><dd>Giao dịch không thành công.</dd>
              <dt>{PAYMENT_STATUS.Cancelled.label}</dt><dd>Giao dịch thanh toán đã bị huỷ.</dd>
              <dt>{PAYMENT_STATUS.Expired.label}</dt><dd>Đã quá thời hạn thanh toán.</dd>
            </dl>
          </div>
        </div>
        <p><strong>Không xác định</strong> xuất hiện khi hệ thống chưa có nhãn cho trạng thái nhận được.</p>
      </GuideCard>

      <GuideCard id="khach-tu-dat" tip="Thêm khách trước khi gửi link và nhắc khách đặt hàng bằng đúng SĐT đã lưu.">
        <ol>
          <li>Gửi link <a href={STOREFRONT_URL} target="_blank" rel="noreferrer">{STOREFRONT_URL.replace(/^https?:\/\//, '')}</a> hoặc link sản phẩm để khách tự đặt.</li>
          <li>Khi tạo đơn, hệ thống lấy sale đang phụ trách hồ sơ khách và ghi vào đơn (<code>sale_id</code>). KPI đơn hàng của bạn chỉ tính những đơn mang <code>sale_id</code> của bạn.</li>
          <li>KPI lọc theo <strong>ngày đặt</strong> trong tháng đã chọn. Chỉ đơn <strong>Hoàn thành</strong> được cộng vào doanh thu. Đơn huỷ bị loại khỏi số đơn và giá trị <strong>Chờ hoàn thành</strong>.</li>
        </ol>
      </GuideCard>

      <GuideCard id="cau-hoi" tip="Khi cần hỗ trợ kiểm tra đơn, gửi kèm mã đơn và nội dung thông báo đang thấy.">
        <dl className="guide-faq">
          <dt>Vì sao đăng nhập báo tài khoản này không phải tài khoản sale?</dt>
          <dd>Dùng tài khoản được cấp quyền sale để vào Kênh bán hàng.</dd>
          <dt>Tra cứu MST không thấy kết quả thì làm sao?</dt>
          <dd>Kiểm tra lại MST, rồi nhập tay tên công ty và địa chỉ xuất hoá đơn theo thông tin khách cung cấp.</dd>
          <dt>Vì sao nút Tạo đơn chưa bấm được?</dt>
          <dd>Kiểm tra đã chọn khách, có sản phẩm trong giỏ, có đủ địa chỉ giao hàng và thông tin VAT nếu đã bật.</dd>
          <dt>Tôi có thể sửa giá bán hoặc chọn cách thanh toán khác không?</dt>
          <dd>Giá do hệ thống tính. Đơn sale lập hỗ trợ COD và VietQR. Khách có thể tự đặt trên website để chọn cách thanh toán phù hợp.</dd>
          <dt>Khách đã đặt mà tôi chưa thấy đơn thì kiểm tra ở đâu?</dt>
          <dd>Vào Đơn hàng, chọn đúng tháng đặt rồi tìm theo mã đơn hoặc SĐT. Với đơn khách tự đặt, kiểm tra khách đã thuộc danh sách của bạn khi đặt đơn.</dd>
          <dt>Đơn đã thanh toán thì doanh thu tăng ngay chưa?</dt>
          <dd>Khi đơn chuyển sang Hoàn thành, doanh thu được ghi nhận vào tháng đặt đơn.</dd>
        </dl>
      </GuideCard>
    </article>
  );
}
