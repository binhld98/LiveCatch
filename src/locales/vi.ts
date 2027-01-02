import type { Translation } from './en.ts'

export const vi: Translation = {
  shared: {
    nav: {
      overview: 'Tổng quan',
      channels: 'Kênh',
      recordings: 'Bản ghi',
      exports: 'Bản xuất',
      notifications: 'Thông báo',
      account: 'Tài khoản',
      billing: 'Thanh toán',
    },
    errors: {
      title: 'Đã xảy ra lỗi',
      appBody: 'LiveCatch đã gặp sự cố. Vui lòng tải lại trang.',
      pageBody: 'Trang này gặp sự cố. Tải lại trang hoặc chọn mục khác trên menu.',
      reloadPage: 'Tải lại trang',
      notFoundTitle: 'Không tìm thấy trang',
      notFoundBody: 'Trang này không tồn tại hoặc đã đổi địa chỉ.',
    },
    plan: {
      current: 'Gói hiện tại',
      ended: '{{plan}} hết hạn',
      hoursUsed: 'Giờ đã ghi',
      listenersUsed: 'Kênh đang lắng nghe',
    },
    planName: {
      trial: 'Trial',
      plus: 'Plus',
      pro: 'Pro',
      max: 'Max',
    },
    notifications: {
      unread: '{{count}} chưa đọc',
      markAllRead: 'Đánh dấu tất cả đã đọc',
      viewAll: 'Xem tất cả thông báo',
    },
    userMenu: {
      theme: 'Giao diện',
      language: 'Ngôn ngữ',
      logOut: 'Đăng xuất',
    },
    theme: {
      light: 'Sáng',
      dark: 'Tối',
      system: 'Theo hệ thống',
    },
    upgradeTitle: {
      listenerLimit: 'Đã đạt giới hạn kênh lắng nghe',
      noHoursLeft: 'Đã hết giờ ghi hình',
      trialEnded: 'Gói dùng thử đã hết hạn',
      planEnded: 'Gói của bạn đã hết hạn',
    },
    upgradeBody: {
      listenerLimit:
        'Ngừng lắng nghe một kênh khác hoặc nâng cấp gói để lắng nghe thêm nhiều kênh cùng lúc.',
      noHoursLeft: 'Bạn đã dùng hết giờ ghi hình trong tháng này. Nâng cấp gói để tiếp tục.',
      trialEnded: 'Chọn một gói để tiếp tục lắng nghe kênh.',
      planEnded: 'Chọn một gói để tiếp tục lắng nghe kênh.',
    },
    actions: {
      upgradePlan: 'Nâng cấp gói',
      maybeLater: 'Để sau',
    },
  },
  channels: {
    page: {
      description: 'Thêm kênh và chọn kênh muốn lắng nghe.',
    },
  },
}
