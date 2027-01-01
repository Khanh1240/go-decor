// Trang quản trị không cho trang khác nhúng vào khung, tránh bị lừa bấm nút mà không biết.
if(self!==top){document.documentElement.remove();throw Error('Trang quản trị không mở trong khung được.')}
