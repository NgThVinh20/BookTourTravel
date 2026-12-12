//const { pathAdmin } = require("../../config/variable.config");

// Login Form
const loginForm = document.querySelector("#login-form");
if (loginForm) {
  const validation = new JustValidate("#login-form");

  validation
    .addField("#email", [
      {
        rule: "required",
        errorMessage: "Vui lòng nhập email của bạn!",
      },
      {
        rule: "email",
        errorMessage: "Email không đúng định dạng!",
      },
    ])
    .addField("#password", [
      {
        rule: "required",
        errorMessage: "Vui lòng nhập mật khẩu!",
      },
    ])
    .onSuccess((event) => {
      const email = event.target.email.value;
      const password = event.target.password.value;
      const rememberPassword = event.target.rememberPassword.checked;

      const dataFinal = {
        email: email,
        password: password,
        rememberPassword: rememberPassword,
      };

      fetch(`/${pathAdmin}/account/login`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },

        body: JSON.stringify(dataFinal),
      })
        .then((res) => res.json())
        .then((data) => {
          //console.log(data);

          if (data.code == "error") {
            notify.error(data.message);
          }
          if (data.code == "success") {
            drawNotify(data.code, data.message);
            // nếu đăng ký thành công chuyển hướng nta sang trang khác
            window.location.href = `/${pathAdmin}/dashboard`;
          }
        });
    });
}
// End Login Form

// Register Form
const registerForm = document.querySelector("#register-form");
if (registerForm) {
  const validation = new JustValidate("#register-form");

  validation
    .addField("#fullName", [
      {
        rule: "required",
        errorMessage: "Vui lòng nhập họ tên!",
      },
      {
        rule: "minLength",
        value: 5,
        errorMessage: "Họ tên phải có ít nhất 5 ký tự!",
      },
      {
        rule: "maxLength",
        value: 50,
        errorMessage: "Họ tên không được vượt quá 50 ký tự!",
      },
    ])

    .addField("#email", [
      {
        rule: "required",
        errorMessage: "Vui lòng nhập email của bạn!",
      },
      {
        rule: "email",
        errorMessage: "Email không đúng định dạng!",
      },
    ])

    .addField("#password", [
      {
        rule: "required",
        errorMessage: "Vui lòng nhập mật khẩu!",
      },
      {
        validator: (value) => value.length >= 8,
        errorMessage: "Mật khẩu phải chứa ít nhất 8 ký tự!",
      },
      {
        validator: (value) => /[A-Z]/.test(value),
        errorMessage: "Mật khẩu phải chứa ít nhất một chữ cái in hoa!",
      },
      {
        validator: (value) => /[a-z]/.test(value),
        errorMessage: "Mật khẩu phải chứa ít nhất một chữ cái thường!",
      },
      {
        validator: (value) => /\d/.test(value),
        errorMessage: "Mật khẩu phải chứa ít nhất   một chữ số!",
      },
      {
        validator: (value) => /[@$!%*?&]/.test(value),
        errorMessage: "Mật khẩu phải chứa ít nhất một ký tự đặc biệt!",
      },
    ])

    .addField("#agree", [
      {
        rule: "required",
        errorMessage: "Bạn phải đồng ý với các điều khoản và điều kiện!",
      },
    ])
    // .onSuccess  là hàm được cung cấp bởi thư viện JustValidate
    .onSuccess((event) => {
      const fullName = event.target.fullName.value;
      const email = event.target.email.value;
      const password = event.target.password.value;

      //Gom dữ liệu trên thành 1 đối tượng
      const dataFinal = {
        fullName: fullName,
        email: email,
        password: password,
      };

      // sử dụng hàm fetch gửi dữ liệu lên back end
      fetch(`/${pathAdmin}/account/register`, {
        method: "POST", //Gửi dữ liệu mới lên server ,Khác với "GET" (chỉ lấy dữ liệu)
        headers: {
          "Content-Type": "application/json",
        }, //Cho server biết dữ liệu bạn gửi lên là dạng JSON
        body: JSON.stringify(dataFinal), //để chuyển object thành chuỗi JSON,
      })
        .then((res) => res.json()) //Chuyển kết quả trả về từ server (dạng JSON) thành JavaScript object
        .then((data) => {
          //In ra kết quả back-end tra về
          //console.log(data);

          //In ra dòng thông báo
          if (data.code == "error") {
            notify.error(data.message);
          }
          if (data.code == "success") {
            drawNotify(data.code, data.message);
            // nếu đăng ký thành công chuyển hướng nta sang trang khác
            window.location.href = `/${pathAdmin}/account/register-initial`;
          }
        });

      // console.log(fullName);
      // console.log(email);
      // console.log(password);
    });
}
// End Register Form

// Forgot Password Form
const forgotPasswordForm = document.querySelector("#forgot-password-form");
if (forgotPasswordForm) {
  const validation = new JustValidate("#forgot-password-form");

  validation
    .addField("#email", [
      {
        rule: "required",
        errorMessage: "Vui lòng nhập email của bạn!",
      },
      {
        rule: "email",
        errorMessage: "Email không đúng định dạng!",
      },
    ])

    .onSuccess((event) => {
      const email = event.target.email.value;
      // console.log(email);

      const dataFinal = {
        email: email,
      };

      // sử dụng hàm fetch gửi dữ liệu lên back end
      // console.log("pathAdmin = ", pathAdmin);
      fetch(`/${pathAdmin}/account/forgot-password`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify(dataFinal),
      })
        .then((res) => res.json())
        .then((data) => {
          if (data.code == "error") {
            notify.error(data.message);
          }

          if (data.code == "success") {
            drawNotify(data.code, data.message);
            window.location.href = `/${pathAdmin}/account/otp-password?email=${email}`; //truyền theo biến email qua URL để xử lý tiếp.
          }
        });
    });
}
// End Forgot Password Form

// OTP Password Form
const otpPasswordForm = document.querySelector("#otp-password-form");
if (otpPasswordForm) {
  const validation = new JustValidate("#otp-password-form");

  validation
    .addField("#otp", [
      {
        rule: "required",
        errorMessage: "Vui lòng nhập mã OTP!",
      },
    ])
    .onSuccess((event) => {
      const otp = event.target.otp.value;

      // Cách lấy ra email từ đường dẫn trước
      // tức lấy từ font end gửi cho back end
      const urlParams = new URLSearchParams(location.search); //Trả về phần query string trong URL, tức là phần sau dấu ?.
      // console.log(urlParams.get("email"))
      const email = urlParams.get("email"); //Lấy giá trị của tham số email trong query string.

      const dataFinal = {
        email: email,
        otp: otp,
      };

      //Gửi dữ liệu lên back end
      fetch(`/${pathAdmin}/account/otp-password`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify(dataFinal),
      })
        .then((res) => res.json())
        .then((data) => {
          if (data.code == "error") {
            notify.error(data.message);
          }
          if (data.code == "success") {
            drawNotify(data.code, data.message);
            // nếu đăng ký thành công chuyển hướng nta sang trang khác
            window.location.href = `/${pathAdmin}/account/reset-password`;
          }
        });
    });
}
// End OTP Password Form

// Reset Password Form
const resetPasswordForm = document.querySelector("#reset-password-form");
if (resetPasswordForm) {
  const validation = new JustValidate("#reset-password-form");

  validation
    .addField("#password", [
      {
        rule: "required",
        errorMessage: "Vui lòng nhập mật khẩu!",
      },
      {
        validator: (value) => value.length >= 8,
        errorMessage: "Mật khẩu phải chứa ít nhất 8 ký tự!",
      },
      {
        validator: (value) => /[A-Z]/.test(value),
        errorMessage: "Mật khẩu phải chứa ít nhất một chữ cái in hoa!",
      },
      {
        validator: (value) => /[a-z]/.test(value),
        errorMessage: "Mật khẩu phải chứa ít nhất một chữ cái thường!",
      },
      {
        validator: (value) => /\d/.test(value),
        errorMessage: "Mật khẩu phải chứa ít nhất một chữ số!",
      },
      {
        validator: (value) => /[@$!%*?&]/.test(value),
        errorMessage: "Mật khẩu phải chứa ít nhất một ký tự đặc biệt!",
      },
    ])
    .addField("#confirm-password", [
      {
        rule: "required",
        errorMessage: "Vui lòng xác nhận mật khẩu!",
      },
      {
        validator: (value, fields) => {
          const password = fields["#password"].elem.value;
          return value == password;
        },
        errorMessage: "Mật khẩu xác nhận không khớp!",
      },
    ])
    .onSuccess((event) => {
      const password = event.target.password.value;

      const dataFinal = {
        password: password,
      };

      //Gửi dữ liệu lên back end
      fetch(`/${pathAdmin}/account/reset-password`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify(dataFinal),
      })
        .then((res) => res.json())
        .then((data) => {
          if (data.code == "error") {
            notify.error(data.message);
          }
          if (data.code == "success") {
            drawNotify(data.code, data.message);
            // nếu đăng ký thành công chuyển hướng nta sang trang khác
            window.location.href = `/${pathAdmin}/dashboard`;
          }
        });
    });
}
// End Reset Password Form
