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
      cancel: 'Hủy',
      tryAgain: 'Thử lại',
    },
  },
  channels: {
    page: {
      description: 'Thêm kênh và chọn kênh muốn lắng nghe.',
    },
    status: {
      stopped: 'Đã ngừng',
      listening: 'Đang lắng nghe',
      recording: 'Đang ghi hình',
    },
    liveStatus: {
      live: 'Đang live',
      notLive: 'Không live',
      unknown: 'Không rõ',
    },
    stopReason: {
      hoursRanOut: 'Đã hết giờ ghi hình',
      trialEnded: 'Gói dùng thử đã hết hạn',
      planEnded: 'Gói của bạn đã hết hạn',
      planChanged: 'Gói của bạn đã thay đổi',
    },
    lastChecked: {
      justNow: 'Vừa kiểm tra',
      ago: 'Kiểm tra {{value, relativetime}}',
    },
    actions: {
      addChannel: 'Thêm kênh',
      startListening: 'Bật lắng nghe',
      stopListening: 'Ngừng lắng nghe',
      stopRecording: 'Ngừng ghi hình',
    },
    card: {
      openOn: 'Mở trên {{platform}}',
      viewRecordings: 'Xem bản ghi',
      remove: 'Xóa',
      removeTitle: 'Xóa kênh này?',
      removeBody: 'Các bản ghi vẫn được giữ đến khi hết hạn.',
      removeRecordingBody:
        'Các bản ghi vẫn được giữ đến khi hết hạn. Buổi đang ghi sẽ dừng ngay và lưu lại phần đã ghi.',
      removeConfirm: 'Xóa kênh',
      stopRecordingTitle: 'Ngừng ghi hình?',
      stopRecordingBody:
        'Buổi đang ghi sẽ dừng ngay và lưu lại phần đã ghi. Kênh cũng ngừng lắng nghe, nên các buổi live sau sẽ không được ghi cho đến khi bạn bật lắng nghe lại.',
    },
    addForm: {
      link: 'Link kênh',
      linkPlaceholder: 'Dán link TikTok hoặc Douyin',
      linkInvalid: 'Vui lòng dán link TikTok hoặc Douyin hợp lệ.',
      lookupFailed: 'Không nhận diện được kênh này. Vui lòng kiểm tra lại link.',
      alreadyInList: 'Kênh này đã có trong danh sách.',
      showInList: 'Xem trong danh sách',
      listeningHint: 'LiveCatch tự động ghi lại mọi buổi live khi bật lắng nghe.',
      addFailed: 'Không thể thêm kênh. Vui lòng thử lại.',
    },
    list: {
      searchPlaceholder: 'Tìm theo tên hoặc username',
      searchPlaceholderShort: 'Tên, username',
      allStatuses: 'Mọi trạng thái',
      previous: 'Trước',
      next: 'Sau',
      pageOf: 'Trang {{page}} / {{total}}',
      emptyTitle: 'Chưa có kênh nào',
      emptyBody: 'Thêm kênh để LiveCatch tự động ghi lại các buổi live khi bật lắng nghe.',
      noMatchTitle: 'Không có kênh phù hợp',
      noMatchBody: 'Thử từ khóa hoặc trạng thái khác.',
      clearFilters: 'Xóa bộ lọc',
      loadFailedTitle: 'Không tải được danh sách kênh',
      loadFailedBody: 'Vui lòng kiểm tra kết nối mạng và thử lại.',
    },
    toast: {
      added: 'Đã thêm kênh',
      addedNotListening: 'Đã thêm kênh nhưng chưa thể bật lắng nghe.',
      removed: 'Đã xóa kênh',
      removeFailed: 'Không thể xóa kênh. Vui lòng thử lại.',
      startListeningFailed: 'Không thể bật lắng nghe. Vui lòng thử lại.',
      stopListeningFailed: 'Không thể ngừng lắng nghe. Vui lòng thử lại.',
      stopRecordingFailed: 'Không thể ngừng ghi hình. Vui lòng thử lại.',
    },
  },
}
