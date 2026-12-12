//taoj biến notyfy để sử dụng thư viện Notyf
var notify = new Notyf({
  duration: 3000,
  position: {
    x: "right",
    y: "top",
  },
  dismissible: true,
});

let exitsNotify = sessionStorage.getItem("notify");
if (exitsNotify) {
  exitsNotify = JSON.parse(exitsNotify); // chuyển về dạng JS
  if (exitsNotify.code == "error") {
    notify.error(exitsNotify.message);
  }
  if (exitsNotify.code == "success") {
    notify.success(exitsNotify.message);
  }
  sessionStorage.removeItem("notify");
}

//vẽ ra cái thông báo
const drawNotify = (code, message) => {
  sessionStorage.setItem(
    "notify",
    JSON.stringify({
      code: code,
      message: message,
    })
  );
};
//End Notify
