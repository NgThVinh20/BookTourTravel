// Menu Mobile
const buttonMenuMobile = document.querySelector(".header .inner-menu-mobile");
if (buttonMenuMobile) {
  const menu = document.querySelector(".header .inner-menu");

  // Click vào button mở menu
  buttonMenuMobile.addEventListener("click", () => {
    menu.classList.add("active");
  });

  // Click vào overlay đóng menu
  const overlay = menu.querySelector(".inner-overlay");
  if (overlay) {
    overlay.addEventListener("click", () => {
      menu.classList.remove("active");
    });
  }

  // Click vào icon down mở sub menu
  const listButtonSubMenu = menu.querySelectorAll("ul > li > i");
  listButtonSubMenu.forEach((button) => {
    button.addEventListener("click", () => {
      button.parentNode.classList.toggle("active");
    });
  });
}
// End Menu Mobile

// Box Address Section 1
const boxAddressSection1 = document.querySelector(
  ".section-1 .inner-form .inner-box.inner-address"
);
if (boxAddressSection1) {
  // Ẩn/hiện box suggest
  const input = boxAddressSection1.querySelector(".inner-input");

  input.addEventListener("focus", () => {
    boxAddressSection1.classList.add("active");
  });

  input.addEventListener("blur", () => {
    boxAddressSection1.classList.remove("active");
  });

  // Sự kiện click vào từng item
  const listItem = boxAddressSection1.querySelectorAll(
    ".inner-suggest-list .inner-item"
  );
  listItem.forEach((item) => {
    item.addEventListener("mousedown", () => {
      const title = item.querySelector(".inner-item-title").innerHTML.trim();
      if (title) {
        input.value = title;
      }
    });
  });
}
// End Box Address Section 1

// Box User Section 1
const boxUserSection1 = document.querySelector(
  ".section-1 .inner-form .inner-box.inner-user"
);
if (boxUserSection1) {
  // Hiện box quantity
  const input = boxUserSection1.querySelector(".inner-input");

  input.addEventListener("focus", () => {
    boxUserSection1.classList.add("active");
  });

  // Ẩn box quantity
  document.addEventListener("click", (event) => {
    // Kiểm tra nếu click không nằm trong khối `.inner-box.inner-user`
    if (!boxUserSection1.contains(event.target)) {
      boxUserSection1.classList.remove("active");
    }
  });

  // Thêm số lượng vào ô input
  const updateQuantityInput = () => {
    const listBoxNumber = boxUserSection1.querySelectorAll(
      ".inner-count .inner-number"
    );
    const listNumber = [];
    listBoxNumber.forEach((boxNumber) => {
      const number = parseInt(boxNumber.innerHTML.trim());
      listNumber.push(number);
    });
    const value = `NL: ${listNumber[0]}, TE: ${listNumber[1]}, EB: ${listNumber[2]}`;
    input.value = value;
  };

  // Bắt sự kiện click nút up
  const listButtonUp = boxUserSection1.querySelectorAll(
    ".inner-count .inner-up"
  );
  listButtonUp.forEach((button) => {
    button.addEventListener("click", () => {
      const parent = button.parentNode;
      const boxNumber = parent.querySelector(".inner-number");
      const number = parseInt(boxNumber.innerHTML.trim());
      const numberUpdate = number + 1;
      boxNumber.innerHTML = numberUpdate;
      updateQuantityInput();
    });
  });

  // Bắt sự kiện click nút down
  const listButtonDown = boxUserSection1.querySelectorAll(
    ".inner-count .inner-down"
  );
  listButtonDown.forEach((button) => {
    button.addEventListener("click", () => {
      const parent = button.parentNode;
      const boxNumber = parent.querySelector(".inner-number");
      const number = parseInt(boxNumber.innerHTML.trim());
      if (number > 0) {
        const numberUpdate = number - 1;
        boxNumber.innerHTML = numberUpdate;
        updateQuantityInput();
      }
    });
  });
}
// End Box User Section 1

// Clock Expire
const clockExpire = document.querySelector("[clock-expire]");
if (clockExpire) {
  const expireDateTimeString = clockExpire.getAttribute("clock-expire");

  // Chuyển đổi chuỗi thời gian thành đối tượng Date
  const expireDateTime = new Date(expireDateTimeString);

  // Hàm cập nhật đồng hồ
  const updateClock = () => {
    const now = new Date();
    const remainingTime = expireDateTime - now; // quy về đơn vị mili giây

    if (remainingTime > 0) {
      const days = Math.floor(remainingTime / (24 * 60 * 60 * 1000));
      // Tính số ngày, 24 * 60 * 60 * 1000 Tích của các số này = số mili giây trong 1 ngày

      const hours = Math.floor((remainingTime / (60 * 60 * 1000)) % 24);
      // Tính số giờ, 60 * 60 * 1000 Chia remainingTime cho giá trị này để nhận được tổng số giờ.
      // % 24 Lấy phần dư khi chia tổng số giờ cho 24 để chỉ lấy số giờ còn lại trong ngày.

      const minutes = Math.floor((remainingTime / (60 * 1000)) % 60);
      // Tính số phút, 60 * 1000 Chia remainingTime cho giá trị này để nhận được tổng số phút.
      // % 60 Lấy phần dư khi chia tổng số phút cho 60 để chỉ lấy số phút còn lại trong giờ.

      const seconds = Math.floor((remainingTime / 1000) % 60);
      // Tính số giây, 1000 Chia remainingTime cho giá trị này để nhận được tổng số giây.
      // % 60 Lấy phần dư khi chia tổng số giây cho 60 để chỉ lấy số giây còn lại trong phút.

      // Cập nhật giá trị vào thẻ span
      const listBoxNumber = clockExpire.querySelectorAll(".inner-number");
      listBoxNumber[0].innerHTML = `${days}`.padStart(2, "0");
      listBoxNumber[1].innerHTML = `${hours}`.padStart(2, "0");
      listBoxNumber[2].innerHTML = `${minutes}`.padStart(2, "0");
      listBoxNumber[3].innerHTML = `${seconds}`.padStart(2, "0");
    } else {
      // Khi hết thời gian, dừng đồng hồ
      clearInterval(intervalClock);
    }
  };

  // Gọi hàm cập nhật đồng hồ mỗi giây
  const intervalClock = setInterval(updateClock, 1000);
}
// End Clock Expire

// Box Filter
const buttonFilterMobile = document.querySelector(
  ".section-9 .inner-filter-mobile"
);
if (buttonFilterMobile) {
  const boxLeft = document.querySelector(".section-9 .inner-left");
  buttonFilterMobile.addEventListener("click", () => {
    boxLeft.classList.add("active");
  });

  const overlay = document.querySelector(
    ".section-9 .inner-left .inner-overlay"
  );
  overlay.addEventListener("click", () => {
    boxLeft.classList.remove("active");
  });
}
// End Box Filter

// Khởi tạo AOS
AOS.init();
// Hết Khởi tạo AOS

// Swiper Section 2
const swiperSection2 = document.querySelector(".swiper-section-2");
if (swiperSection2) {
  new Swiper(".swiper-section-2", {
    slidesPerView: 1,
    spaceBetween: 20,
    autoplay: {
      delay: 4000,
    },
    loop: true,
    breakpoints: {
      992: {
        slidesPerView: 2,
      },
      1200: {
        slidesPerView: 3,
      },
    },
  });
}
// End Swiper Section 2

// Swiper Section 3
const swiperSection3 = document.querySelector(".swiper-section-3");
if (swiperSection3) {
  new Swiper(".swiper-section-3", {
    slidesPerView: 1,
    spaceBetween: 20,
    autoplay: {
      delay: 4000,
    },
    loop: true,
    pagination: {
      el: ".swiper-pagination",
      clickable: true,
    },
    breakpoints: {
      576: {
        slidesPerView: 2,
      },
      992: {
        slidesPerView: 3,
      },
    },
  });
}
// End Swiper Section 3

// Swiper Box Images
const boxImages = document.querySelector(".box-images");
if (boxImages) {
  const swiperBoxImagesThumb = new Swiper(".swiper-box-images-thumb", {
    spaceBetween: 5,
    slidesPerView: 4,
    breakpoints: {
      576: {
        spaceBetween: 10,
      },
    },
  });

  const swiperBoxImagesMain = new Swiper(".swiper-box-images-main", {
    spaceBetween: 0,
    thumbs: {
      swiper: swiperBoxImagesThumb,
    },
  });
}
// End Swiper Box Images

// Zoom Box Images Main
const boxImagesMain = document.querySelector(".box-images .inner-images-main");
if (boxImagesMain) {
  new Viewer(boxImagesMain);
}
// End Zoom Box Images Main

// Box Tour Schedule
const boxTourSchedule = document.querySelector(".box-tour-schedule");
if (boxTourSchedule) {
  new Viewer(boxTourSchedule);
}
// End Box Tour Schedule
//box tour ìnfor
const boxTourInfor = document.querySelector(".box-tour-info");
if (boxTourInfor) {
  const buttonViewAll = boxTourInfor.querySelector(".inner-read-more button");
  buttonViewAll.addEventListener("click", () => {
    if (boxTourInfor.classList.contains("active")) {
      boxTourInfor.classList.remove("active");
      buttonViewAll.innerHTML = "Xem tất cả";
    } else {
      boxTourInfor.classList.add("active");
      buttonViewAll.innerHTML = "Ẩn bớt";
    }
  });
}
//end box tour infor
// Email Form
const emailForm = document.querySelector("#email-form");
if (emailForm) {
  const validation = new JustValidate("#email-form");
  validation
    .addField("#email-input", [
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
      const numberPhone = event.target.numberPhone.value;
      const dataFinal = {
        email: email,
        numberPhone: numberPhone,
      };

      fetch(`/contact/create/`, {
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
            notify.success(data.message);
            //Thành công xóa email ở giao diện đi
            emailForm.email.value = "";
            emailForm.numberPhone.value = "";
          }
        });
    });
}
// End Email Form

// Coupon Form
const couponForm = document.querySelector("#coupon-form");
if (couponForm) {
  const validation = new JustValidate("#coupon-form");

  validation.onSuccess((event) => {
    const coupon = event.target.coupon.value;
    console.log(coupon);
  });
}
// End Email Form

// Order Form
const orderForm = document.querySelector("#order-form");
if (orderForm) {
  const validation = new JustValidate("#order-form");

  validation
    .addField("#full-name-input", [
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
    .addField("#phone-input", [
      {
        rule: "required",
        errorMessage: "Vui lòng nhập số điện thoại!",
      },
      {
        rule: "customRegexp",
        value: /(84|0[3|5|7|8|9])+([0-9]{8})\b/g,
        errorMessage: "Số điện thoại không đúng định dạng!",
      },
    ])
    .onSuccess((event) => {
      const fullName = event.target.fullName.value;
      const phone = event.target.phone.value;
      const email = event.target.email.value;
      const address = event.target.address.value;
      const note = event.target.note.value;
      const method = event.target.method.value;
      let cart = JSON.parse(localStorage.getItem("cart"));
      cart = cart.filter((item) => {
        return (
          item.checked == true &&
          item.quantityAdult + item.quantityChildren + item.quantityBaby > 0
        );
      });

      if (cart.length > 0) {
        const dataFinal = {
          fullName: fullName,
          phone: phone,
          email: email,
          address: address,
          note: note,
          paymentMethod: method,
          items: cart,
        };

        fetch(`/order/create`, {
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
              //Khi thành công phải xóa các tour đó khỏi giỏ hàng
              let cart = JSON.parse(localStorage.getItem("cart"));
              cart = cart.filter((item) => item.check == false);
              localStorage.setItem("cart", JSON.stringify(cart));

              //Làm thanh toán bằng các phương thức
              switch (method) {
                case "money":
                case "bank":
                  //CHuyển sang trang đặt hàng thành công
                  drawNotify(data.code, data.message);
                  window.location.href = `/order/success?orderCode=${data.orderCode}&phone=${phone}`;
                  break;

                case "zalopay":
                  //Chuyển sang trang thanh toán bằng zaloPay
                  window.location.href = `/order/payment-zalopay?orderCode=${data.orderCode}&phone=${phone}`;
                  break;
                case "vnpay":
                  //Chuyển sang trang thanh toán bằng zaloPay
                  window.location.href = `/order/payment-vnpay?orderCode=${data.orderCode}&phone=${phone}`;
                  break;
              }
            }
          });
      } else {
        notify.error("Vui lòng chọn ít nhất 1 Tour!");
      }
    });

  // List Input Method
  const listInputMethod = orderForm.querySelectorAll("input[name='method']");
  const elementInfoBank = orderForm.querySelector(".inner-info-bank");

  listInputMethod.forEach((inputMethod) => {
    inputMethod.addEventListener("change", () => {
      if (inputMethod.value == "bank") {
        elementInfoBank.classList.add("active");
      } else {
        elementInfoBank.classList.remove("active");
      }
    });
  });
  // End List Input Method
}
// End Order Form

//Box-filter bộ lọc
const boxFilter = document.querySelector(".box-filter");
if (boxFilter) {
  //Tạo một URL đối tượng trỏ đến đường dẫn /search cùng domain hiện tại.
  const url = new URL(`${window.location.origin}/search`);

  const button = boxFilter.querySelector(".inner-button");

  const filterList = [
    "locationFrom",
    "locationTo",
    "departureDate",
    "stockAdult",
    "stockChildren",
    "stockBaby",
    "price",
  ];

  button.addEventListener("click", () => {
    //duyệt qua từng tên input trong mảng filterList.
    for (const item of filterList) {
      //lấy giá trị hiện tại mà người dùng đã nhập/chọn.
      const value = boxFilter.querySelector(`[name="${item}"]`).value;

      if (value) {
        url.searchParams.set(item, value);
      } else {
        url.searchParams.delete(item);
      }
    }
    window.location.href = url.href;
    // console.log(url.href);
  });

  //Hiển thị giá trị mặc định
  //Lấy URL hiện tại của trang (bao gồm query string).
  const urlCurrent = new URL(window.location.href);
  //Lặp qua filterList để xem trong URL có chứa tham số hay không.
  for (const item of filterList) {
    //lấy giá trị tham số từ URL.
    const valueCurrent = urlCurrent.searchParams.get(item);
    if (valueCurrent) {
      //Gán giá trị này ngược trở lại vào input/select tương ứng:
      boxFilter.querySelector(`[name = "${item}"]`).value = valueCurrent;
    }
  }
}
//End Box-filter bộ lọc

// Sort buttons
const sortButtons = document.querySelectorAll(".inner-sort button[data-sort]");
if (sortButtons.length > 0) {
  sortButtons.forEach((button) => {
    button.addEventListener("click", () => {
      const sortValue = button.getAttribute("data-sort");
      const url = new URL(window.location.href);
      url.searchParams.set("sort", sortValue);
      window.location.href = url.href;
    });
  });
}
// End Sort buttons



// Form-search
const formSearch = document.querySelector("[form-search]");
if (formSearch) {
  //Tạo đường dẫn
  const url = new URL(`${window.location.origin}/search`);

  formSearch.addEventListener("submit", (event) => {
    //Form mặc định sẽ reload trang khi submit.
    event.preventDefault(); //Ngăn chặn hành vi mặc định là load lại trang

    //Điểm đến
    const nameTourInput = formSearch.querySelector("#nameTour");
    const nameTour = nameTourInput.value;
    if(nameTour){
      url.searchParams.set("nameTour", nameTour);
    }else{
      url.searchParams.delete("nameTour");
    }
    

    //Số lượng

    const listQuantity = ["stockAdult", "stockChildren", "stockBaby"];
    for (const item of listQuantity) {
      const element = formSearch.querySelector(`[${item}]`);
      const value = element.innerHTML.trim();
      if (value) {
        url.searchParams.set(item, value);
      } else {
        url.searchParams.delete(item);
      }
    }

    //Ngày khởi hành
    //lấy thuộc tính giá trị của thuộc tính name = depatureDate
    const departureDate = formSearch.departureDate.value;
    if (departureDate) {
      url.searchParams.set("departureDate", departureDate);
    } else {
      url.searchParams.delete("departureDate");
    }
    //End Ngày khởi hành

    //Chuyển hướng sang trang có url mới
    window.location.href = url.href;
    // console.log(url.href);



    
  });
}
//End Form-search

//Initial Cart (khởi tạo giỏ hàng)
const cart = localStorage.getItem("cart");
//nếu chưa có mảng cart trong locastorage thì tạo
if (!cart) {
  localStorage.setItem("cart", JSON.stringify([]));
}
// End Initial Cart (khởi tạo giỏ hàng)

//Mini cart (xe giỏ hàng)
const drawMiniCart = () => {
  const miniCart = document.querySelector("[mini-cart]");
  if (miniCart) {
    //Lấy ra giỏ hàng
    const cart = JSON.parse(localStorage.getItem("cart"));
    miniCart.innerHTML = cart.length;
  }
};
drawMiniCart();
//End Mini cart (xe giỏ hàng)

//Box-tour-detail (trang chi tiết Tour)
const boxTourDetail = document.querySelector(".box-tour-detail");
if (boxTourDetail) {
  const listInputQuantity = boxTourDetail.querySelectorAll("[input-quantity]");
  const elementTotalPrice = boxTourDetail.querySelector("[totalPrice]");

  //Khi click nút them giỏ hàng lấy ra được các thứ cần lấy
  const buttonAddCart = boxTourDetail.querySelector("[button-add-cart]");
  const tourId = buttonAddCart.getAttribute("tour-id");

  const cart = JSON.parse(localStorage.getItem("cart"));
  // kiểm tra xem giỏ hàng hiện có tourId này chưa.
  const existItem = cart.find((item) => item.tourId == tourId);

  const drawBoxTourDetail = () => {
      let totalPrice = 0;
      listInputQuantity.forEach((input) => {
      let quantity = parseInt(input.value);
      const feilName = input.getAttribute("input-quantity");
      const price = parseInt(input.getAttribute("data-price"));
      const min = parseInt(input.getAttribute("min"));
      const max = parseInt(input.getAttribute("max"));
      if (quantity < min) {
        quantity = min;
        input.value = min;
      }
      if (quantity > max) {
        quantity = max;
        input.value = max;
      }

      const lableQuantity = boxTourDetail.querySelector(
        `[label-quantity = "${feilName}"]`
      );
      lableQuantity.innerHTML = quantity;

      totalPrice += price * quantity;
    });
    //Hiển thị tổng giá
    elementTotalPrice.innerHTML = totalPrice.toLocaleString("vi-VN");
  };

  listInputQuantity.forEach((input) => {
    input.addEventListener("change", () => {
      drawBoxTourDetail();
    });

    //Nếu tour đã tồn tại trong giỏ (existItem) thì hiện thị dữ liệu input tròn giỏ hàng ra ngoài trang chi tiết tour
    if (existItem) {
      const feildName = input.getAttribute("input-quantity");
      if (feildName == "stockAdult") {
        input.value = existItem["quantityAdult"];
      }
      if (feildName == "stockChildren") {
        input.value = existItem["quantityChildren"];
      }
      if (feildName == "stockBaby") {
        input.value = existItem["quantityBaby"];
      }
      drawBoxTourDetail();
    }
  });

  buttonAddCart.addEventListener("click", () => {
    // Kiểm tra ngày khởi hành
    const departureDateString = buttonAddCart.getAttribute("data-departure-date");
    const departureDate = new Date(departureDateString);
    const currentDate = new Date();

    // Đặt giờ của currentDate về 00:00:00 để so sánh chỉ ngày
    currentDate.setHours(0, 0, 0, 0);
    departureDate.setHours(0, 0, 0, 0);

    if (departureDate < currentDate) {
      notify.error("Ngày khởi hành đã qua, không thể thêm tour vào giỏ hàng!");
      return;
    }

    const locationFrom = boxTourDetail.querySelector(
      `[name = "locationForm"]`
    ).value;
    const quantityAdult = parseInt(
      boxTourDetail.querySelector(`[input-quantity = "stockAdult"]`).value
    );
    const quantityChildren = parseInt(
      boxTourDetail.querySelector(`[input-quantity = "stockChildren"]`).value
    );
    const quantityBaby = parseInt(
      boxTourDetail.querySelector(`[input-quantity = "stockBaby"]`).value
    );

    // Kiểm tra nếu tour còn hàng
    if (quantityAdult + quantityChildren + quantityBaby > 0) {
      const item = {
        tourId: tourId,
        locationFrom: locationFrom,
        quantityAdult: quantityAdult,
        quantityChildren: quantityChildren,
        quantityBaby: quantityBaby,
        checked: true,
      };

      //Thêm đối tượng vào trong mảng cart
      //lấy ra mảng cart khi lấy nó ở dạng JSON phải chuyển về mảng dạng js
      const cart = JSON.parse(localStorage.getItem("cart"));
      const indexItemExist = cart.findIndex((item) => item.tourId == tourId);

      //Nếu tồn tại cart có tourId như kia r thì chỉ cập nhập còn ko thì tạo mưới else
      if (indexItemExist != -1) {
        cart[indexItemExist] = item;
      } else {
        cart.push(item);
      }

      //Cập nhật lại mảng cart vào locastorage
      //Phải chuyển về JSON trước khi lưa vào locastogare
      localStorage.setItem("cart", JSON.stringify(cart));

      // drawNotify("success", "Đã thêm vào giỏ hàng!");
      // window.location.href = "/cart";
      notify.success("Đã thêm tour vào giỏ hàng!");
      drawMiniCart();
    } else {
      notify.error("Tour đã hết hàng");
    }
  });
}
//End Box-tour-detail


//Page Cart (Làm trang giỏ hàng section 11) vẽ giỏ hàng
const drawCart = () => {
  //Vì gọi nên back end lên làm việc dạng JSON nên ko cần dùng JSON.parse để chuyển về js
  const cart = localStorage.getItem("cart");
  fetch("/cart/detail", {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
    },

    body: cart,
  })
    .then((item) => item.json())
    .then((data) => {
      if (data.code == "success") {
        let subtotal = 0;
        let htmlArray = [];

        if (data.cart.length > 0) {
          htmlArray = data.cart.map((item) => {
            if (item.checked) {
              subtotal +=
                item.priceNewAdult * item.quantityAdult +
                item.priceNewChildren * item.quantityChildren +
                item.priceNewBaby * item.quantityBaby;
            }
            return `
          <div class="inner-tour-item">
            <div class="inner-actions">
              <button class="inner-delete"  button-delete tour-id="${
                item.tourId
              }">
              <i class="fa-solid fa-xmark"></i></button>
              <input class="inner-check" type="checkbox" ${
                item.checked ? "checked" : ""
              } input-check tour-id ='${item.tourId}'/>
            </div>
            <div class="inner-product">
              <div class="inner-image">
                <a href="/tour/detal/${item.slug}"><img alt="${
              item.name
            }" src="${item.avatar}" /></a>
              </div>
              <div class="inner-content">
                <div class="inner-title">
                  <a href="/tour/detal/${item.slug}">${item.name}</a>
                </div>
                <div class="inner-meta">
                  <div class="inner-meta-item">Ngày Khởi Hành: <b>${
                    item.departureDate
                  }</div>
                  <div class="inner-meta-item">Khởi Hành Tại: <b>${
                    item.cityName
                  }</b></div>
                </div>
              </div>
            </div>
            <div class="inner-quantity">
              <label class="inner-label">Số Lượng Hành Khách</label>
              <div class="inner-list">
                <div class="inner-item">
                  <div class="inner-item-label">Người lớn:</div>
                  <div class="inner-item-input">
                    <input value="${item.quantityAdult}" min="0" max = "${
              item.stockAdult
            }" type="number" input-quantity = "quantityAdult" tour-id = "${
              item.tourId
            }" />
                  </div>
                  <div class="inner-item-price">
                    <span>${item.quantityAdult}</span>
                    <span>x</span
                    ><span class="inner-highlight">${item.priceNewAdult.toLocaleString(
                      "vi-VN"
                    )}</span>
                  </div>
                </div>
                <div class="inner-item">
                  <div class="inner-item-label">Trẻ em:</div>
                  <div class="inner-item-input">
                    <input value="${item.quantityChildren}" min="0" max="${
              item.stockChildren
            }" 
                    type="number" input-quantity = "quantityChildren" tour-id = "${
                      item.tourId
                    }"/>
                  </div>
                  <div class="inner-item-price">
                    <span>${item.quantityChildren}</span>
                    <span>x</span
                    ><span class="inner-highlight">${item.priceNewChildren.toLocaleString(
                      "vi-VN"
                    )}</span>
                  </div>
                </div>
                <div class="inner-item">
                  <div class="inner-item-label">Em bé:</div>
                  <div class="inner-item-input">
                    <input value="${item.quantityBaby}" min="0"  max="${
              item.stockBaby
            }" type="number" input-quantity = "quantityBaby" tour-id = "${
              item.tourId
            }" />
                  </div>
                  <div class="inner-item-price">
                    <span>${item.quantityBaby}</span>
                    <span>x</span
                    ><span class="inner-highlight">${item.priceNewBaby.toLocaleString(
                      "vi-VN"
                    )}</span>
                  </div>
                </div>
              </div>
            </div>
          </div>
          `;
          });
        } else {
          htmlArray = [
            "<div class = 'inner-no-data'> Không có Tour nào trong giỏ hàng. </div>",
          ];
        }

        let discount = 0;
        let total = subtotal - discount;

        const elementCartList = document.querySelector("[cart-list]");
        elementCartList.innerHTML = htmlArray.join(" ");

        const elementCartSubTotal = document.querySelector("[cart-sub-total]");
        const elementCarTotal = document.querySelector("[cart-total]");
        const elementCarDiscount = document.querySelector("[cart-discount]");

        elementCartSubTotal.innerHTML = subtotal.toLocaleString("vi-VN");
        elementCarTotal.innerHTML = total.toLocaleString("vi-VN");
        elementCarDiscount.innerHTML = discount.toLocaleString("vi-VN");
        drawMiniCart();

        //Sự kiện cập nhật số lượng(trong chính giỏ hàng khi mình thao tác)
        const listInputMethod = document.querySelectorAll("[input-quantity]");
        listInputMethod.forEach((input) => {
          input.addEventListener("change", () => {
            const tourId = input.getAttribute("tour-id");
            const feildName = input.getAttribute("input-quantity");
            let quantity = parseInt(input.value);
            const min = parseInt(input.getAttribute("min"));
            const max = parseInt(input.getAttribute("max"));

            if (quantity < min) {
              quantity = min;
              input.value = min;
              notify.error(`số lượng phải >= ${min}`);
            }
            if (quantity > max) {
              quantity = max;
              input.value = max;
              notify.error(`số lượng không được  <= ${max}`);
            }

            //Lấy giỏ hàng từ localstrorage Cập nhật lại localStorage khi user đổi số lượng
            const cart = JSON.parse(localStorage.getItem("cart"));
            const itemUpdate = cart.find((item) => item.tourId == tourId);
            if (itemUpdate) {
              itemUpdate[feildName] = quantity;
              //lưu laị
              localStorage.setItem("cart", JSON.stringify(cart));
              //gọi lại để vẽ lại các dữ liệu mới nhất
              drawCart();
            }
          });
        });

        //Sự kiện Xóa Tour khỏi giỏ hàng
        const listButtonDelete = document.querySelectorAll("[button-delete]");
        listButtonDelete.forEach((button) => {
          button.addEventListener("click", () => {
            const tourId = button.getAttribute("tour-id");
            let cart = JSON.parse(localStorage.getItem("cart"));
            cart = cart.filter((item) => item.tourId != tourId);
            localStorage.setItem("cart", JSON.stringify(cart));
            drawCart();
          });
        });

        //Sự kiện Checked Tour
        const listInputCheck = document.querySelectorAll("[input-check]");
        listInputCheck.forEach((input) => {
          input.addEventListener("change", () => {
            const tourId = input.getAttribute("tour-id");
            const checked = input.checked;
            const cart = JSON.parse(localStorage.getItem("cart"));
            const itemUpdate = cart.find((item) => item.tourId == tourId);
            if (itemUpdate) {
              itemUpdate.checked = checked;
              //lưu laị
              localStorage.setItem("cart", JSON.stringify(cart));
              //gọi lại để vẽ lại các dữ liệu mới nhất
              drawCart();
            }
          });
        });
      }

      if (data.code == "error") {
        localStorage.setItem("cart", JSON.stringify([]));
      }
    });
};

const pageCart = document.querySelector(`[page-cart]`);
if (pageCart) {
  drawCart();
}
//End Page Cart


