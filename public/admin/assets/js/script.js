// Menu Mobile
const buttonMenuMobile = document.querySelector(".header .inner-button-menu");
if (buttonMenuMobile) {
  const sider = document.querySelector(".sider");
  const siderOverlay = document.querySelector(".sider-overlay");

  buttonMenuMobile.addEventListener("click", () => {
    sider.classList.add("active");
    siderOverlay.classList.add("active");
  });

  siderOverlay.addEventListener("click", () => {
    sider.classList.remove("active");
    siderOverlay.classList.remove("active");
  });
}
// End Menu Mobile

// Schedule Section 8
const scheduleSection8 = document.querySelector(".section-8 .inner-schedule");
if (scheduleSection8) {
  const buttonCreate = scheduleSection8.querySelector(".inner-schedule-create");
  const listItem = scheduleSection8.querySelector(".inner-schedule-list");

  // Tạo mới
  if (buttonCreate) {
    buttonCreate.addEventListener("click", () => {
      const firstItem = listItem.querySelector(".inner-schedule-item");
      const cloneItem = firstItem.cloneNode(true);
      cloneItem.querySelector(".inner-schedule-head input").value = "";

      const body = cloneItem.querySelector(".inner-schedule-body");
      const id = `mce_${Date.now()}`;
      body.innerHTML = `<textarea textarea-mce id="${id}"></textarea>`;

      listItem.appendChild(cloneItem);

      initTinyMCE(`#${id}`);
    });
  }

  listItem.addEventListener("click", (event) => {
    // Đóng/mở item
    if (event.target.closest(".inner-more")) {
      const parentItem = event.target.closest(".inner-schedule-item");
      if (parentItem) {
        parentItem.classList.toggle("hidden");
      }
    }

    // Xóa item
    if (event.target.closest(".inner-remove")) {
      const parentItem = event.target.closest(".inner-schedule-item");
      const totalItem = listItem.querySelectorAll(
        ".inner-schedule-item"
      ).length;
      if (parentItem && totalItem > 1) {
        parentItem.remove();
      }
    }
  });

  // Sắp xếp
  new Sortable(listItem, {
    animation: 150, // Thêm hiệu ứng mượt mà
    handle: ".inner-move", // Chỉ cho phép kéo bằng class .inner-move
    onStart: (event) => {
      const textarea = event.item.querySelector("[textarea-mce]");
      const id = textarea.id;
      tinymce.get(id).remove();
    },
    onEnd: (event) => {
      const textarea = event.item.querySelector("[textarea-mce]");
      const id = textarea.id;
      initTinyMCE(`#${id}`);
    },
  });
}
// End Schedule Section 8

// Filepond Image // thư viện filepond để hiển thị ảnh lên
const listFilepondImage = document.querySelectorAll("[filepond-image]");
let filePond = {};
//Kiểm tra nếu có ít nhất 1 phần tử filepond:
if (listFilepondImage.length > 0) {
  //Duyệt qua từng input để khởi tạo FilePond riêng:
  listFilepondImage.forEach((filepondImage) => {
    //bật chức năng hiển thị ảnh thumbnail
    FilePond.registerPlugin(FilePondPluginImagePreview);
    // kiểm tra định dạng ảnh (jpg, png, ...)
    FilePond.registerPlugin(FilePondPluginFileValidateType);

    let files = null;
    //tìm phần tử cha gần nhất chứa thuộc tính image-default
    const elementImageDefault = filepondImage.closest("[image-default]");

    //Nếu có image-default, lấy ảnh và gán vào files:
    if (elementImageDefault) {
      const imagefault = elementImageDefault.getAttribute("image-default");
      if (imagefault) {
        files = [
          {
            source: imagefault,
          },
        ];
      }
    }

    //Khởi tạo FilePond instance cho từng input:
    filePond[filepondImage.name] = FilePond.create(filepondImage, {
      labelIdle: "+",
      files: files,
    });
  });
}
// End Filepond Image

//Filepond image multi
const listFilepondImageMulti = document.querySelectorAll(
  "[filepond-image-multi]"
);
let filePondMulti = {};
if (listFilepondImageMulti.length > 0) {
  listFilepondImageMulti.forEach((filepondImage) => {
    FilePond.registerPlugin(FilePondPluginImagePreview);
    FilePond.registerPlugin(FilePondPluginFileValidateType);

    //đoạn code giúp khi load lại trang vẫn hiển thị ảnh
    let files = null;
    const elementListImageDefault = filepondImage.closest(
      "[list-image-default]"
    );
    if (elementListImageDefault) {
      let listImageDefault =
        elementListImageDefault.getAttribute("list-image-default");
      if (listImageDefault) {
        listImageDefault = JSON.parse(listImageDefault);
        files = [];
        listImageDefault.forEach((image) => {
          files.push({
            source: image, // Đường dẫn ảnh
          });
        });
      }
    }

    filePondMulti[filepondImage.name] = FilePond.create(filepondImage, {
      labelIdle: "+",
      files: files,
    });
  });
}

//End Filepond image multi

// Biểu đồ doanh thu
//Viết hàm mỗi làn chọn tháng sẽ tự call API
const drawChart = (datefitler) => {
  // Lấy ra ngày hiện tại
  const now = datefitler;

  // Lấy ra thông tin tháng này
  const currentMonth = now.getMonth() + 1;
  const currentYear = now.getFullYear();

  // Lấy ra thông tin tháng trước
  const previousMonthDate = new Date(currentYear, now.getMonth() - 1, 1);
  const previousMonth = previousMonthDate.getMonth() + 1;
  const previousYear = previousMonthDate.getFullYear();

  //Lấy ra tổng số ngày
  const daysInMonthCurrent = new Date(currentYear, currentMonth, 0).getDate();
  const daysInMonthprevious = new Date(
    previousYear,
    previousMonth,
    0
  ).getDate();

  //Lấy tháng có nhiều ngày hơn
  const days =
    daysInMonthCurrent > daysInMonthprevious
      ? daysInMonthCurrent
      : daysInMonthprevious;

  //Tạo mảng chứa các ngày
  const arrayDay = [];
  for (let i = 1; i <= days; i++) {
    arrayDay.push(i);
  }

  //Dữ liệu gửi neen back end
  const dataFinal = {
    currentMonth: currentMonth,
    currentYear: currentYear,
    previousMonth: previousMonth,
    previousYear: previousYear,
    arrayDay: arrayDay,
  };

  fetch(`/${pathAdmin}/dashboard/revenue-chart`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
    },
    body: JSON.stringify(dataFinal),
  })
    .then((res) => res.json())
    .then((data) => {
      console.log(data);
      if (data.code == "success") {
        //Tạo canvas mới
        const stringCanvas = `<canvas></canvas>`;
        //chèn canvas vào thẻ inner-chart
        //document.querySelector() tìm phần tử đầu tiên trong trang có class là .inner-chart nằm trong phần tử có class .section-2.
        const perentChart = document.querySelector(".section-2 .inner-chart");
        //innerHTML cho phép thay đổi toàn bộ nội dung bên trong thẻ .inner-chart.
        perentChart.innerHTML = stringCanvas;
        //innerHTML cho phép thay đổi toàn bộ nội dung bên trong thẻ .inner-chart.
        const canvas = perentChart.querySelector("canvas");

        new Chart(canvas, {
          type: "line",
          data: {
            labels: arrayDay,
            datasets: [
              {
                label: `Tháng ${currentMonth}/${currentYear}`, // Nhãn của dataset
                data: data.dataMonthCurrent, // Dữ liệu
                borderColor: "#4379EE", // Màu viền
                borderWidth: 1.5, // Độ dày của đường
              },
              {
                label: `Tháng ${previousMonth}/${previousYear}`, // Nhãn của dataset
                data: data.dataMonthPrevious, // Dữ liệu
                borderColor: "#EF3826", // Màu viền
                borderWidth: 1.5, // Độ dày của đường
              },
            ],
          },
          options: {
            plugins: {
              legend: {
                position: "bottom",
              },
            },
            scales: {
              x: {
                title: {
                  display: true,
                  text: "Ngày",
                },
              },
              y: {
                title: {
                  display: true,
                  text: "Doanh thu (VND)",
                },
              },
            },
            maintainAspectRatio: false, // Không giữ tỷ lệ khung hình mặc định
          },
        });
      }
    });
};

const revenueChart = document.querySelector("#revenue-chart");
if (revenueChart) {
  const now = new Date();
  drawChart(now);

  const inputFilterMonth = document.querySelector("[filter-month]");
  inputFilterMonth.addEventListener("change", () => {
    const value = inputFilterMonth.value;
    const dateFilter = new Date(value);
    drawChart(dateFilter);
  });
}
// Hết Biểu đồ doanh thu

// Category Create Form
const categoryCreateForm = document.querySelector("#category-create-form");
if (categoryCreateForm) {
  const validation = new JustValidate("#category-create-form");

  validation
    .addField("#name", [
      {
        rule: "required",
        errorMessage: "Vui lòng nhập tên danh mục!",
      },
    ])
    .onSuccess((event) => {
      const name = event.target.name.value;
      const parent = event.target.parent.value;
      const position = event.target.position.value;
      const status = event.target.status.value;
      const avatars = filePond.avatar.getFiles();
      let avatar = null;

      if (avatars.length > 0) {
        avatar = avatars[0].file;
      }
      const description = tinymce.get("description").getContent();
      // const editor = tinymce.get("description");
      // if (!description) {
      //   console.error("TinyMCE chưa được khởi tạo");
      //   return;
      // }

      const formData = new FormData();
      formData.append("name", name);
      formData.append("parent", parent);
      formData.append("position", position);
      formData.append("status", status);
      formData.append("avatar", avatar);
      formData.append("description", description);

      fetch(`/${pathAdmin}/category/create`, {
        method: "POST",
        body: formData, // vì là form nên gửi trực tiếp được lên backends
      })
        .then((res) => res.json())
        .then((data) => {
          if (data.code == "error") {
            notify.error(data.message);
          }
          if (data.code == "success") {
            drawNotify(data.code, data.message);
            window.location.href = `/${pathAdmin}/category/list`;
          }
        });
    });
}
// End Category Create Form

// Category Edit Form
const categoryEditForm = document.querySelector("#category-edit-form");
if (categoryEditForm) {
  const validation = new JustValidate("#category-edit-form");

  validation
    .addField("#name", [
      {
        rule: "required",
        errorMessage: "Vui lòng nhập tên danh mục!",
      },
    ])
    .onSuccess((event) => {
      const id = event.target.id.value;
      const name = event.target.name.value;
      const parent = event.target.parent.value;
      const position = event.target.position.value;
      const status = event.target.status.value;
      const avatars = filePond.avatar.getFiles();

      let avatar = null;

      if (avatars.length > 0) {
        avatar = avatars[0].file;
        //Tìm phần tử cha gần nhất của event.target.avatar có attribute image-default.
        const elementImageDefault =
          event.target.avatar.closest("[image-default]");
        //Lấy giá trị của attribute image-default.
        const imageDefault = elementImageDefault.getAttribute("image-default");
        //Nghĩa là: nếu người dùng không thay đổi ảnh (vẫn giữ ảnh mặc định cũ), thì không coi đó là file mới để upload.
        if (imageDefault.includes(avatar.name)) {
          avatar = undefined;
        }
      }
      const description = tinymce.get("description").getContent();

      //Tạo form Data (thay cho tạo đối tượng xong lại phải chuyển về dạng json)
      const formData = new FormData();
      formData.append("name", name);
      formData.append("parent", parent);
      formData.append("position", position);
      formData.append("status", status);
      formData.append("avatar", avatar);
      formData.append("description", description);

      fetch(`/${pathAdmin}/category/edit/${id}`, {
        method: "PATCH",
        body: formData, // vì là form nên gửi trực tiếp được lên backends
      })
        .then((res) => res.json())
        .then((data) => {
          if (data.code == "error") {
            notify.error(data.message);
          }
          if (data.code == "success") {
            notify.success(data.message);
          }
        });
    });
}
// End Category Edit Form

// Tour Create Form
const tourCreateForm = document.querySelector("#tour-create-form");
if (tourCreateForm) {
  const validation = new JustValidate("#tour-create-form");

  validation
    .addField("#name", [
      {
        rule: "required",
        errorMessage: "Vui lòng nhập tên tour!",
      },
    ])
    .onSuccess((event) => {
      const name = event.target.name.value;
      const category = event.target.category.value;
      const position = event.target.position.value;
      const status = event.target.status.value;
      const featured = event.target.featured.value;
      const avatars = filePond.avatar.getFiles();
      let avatar = null;
      if (avatars.length > 0) {
        avatar = avatars[0].file;
      }
      const priceAdult = event.target.priceAdult.value;
      const priceChildren = event.target.priceChildren.value;
      const priceBaby = event.target.priceBaby.value;
      const priceNewAdult = event.target.priceNewAdult.value;
      const priceNewChildren = event.target.priceNewChildren.value;
      const priceNewBaby = event.target.priceNewBaby.value;
      const stockAdult = event.target.stockAdult.value;
      const stockChildren = event.target.stockChildren.value;
      const stockBaby = event.target.stockBaby.value;
      const locations = [];
      const locationsEnd = [];
      const time = event.target.time.value;
      const vehicle = event.target.vehicle.value;
      const departureDate = event.target.departureDate.value;
      const information = tinymce.get("information").getContent();
      const schedules = [];

      // locations
      const listElementLocation = tourCreateForm.querySelectorAll(
        'input[name="locations"]:checked'
      );
      listElementLocation.forEach((input) => {
        locations.push(input.value);
      });
      // End locations

      // locationsEnd
      const listElementLocationEnd = tourCreateForm.querySelectorAll(
        'input[name="locationsEnd"]:checked'
      );
      listElementLocationEnd.forEach((input) => {
        locationsEnd.push(input.value);
      });
      // End locationsEnd

      // schedules
      const listElementScheduleItem = tourCreateForm.querySelectorAll(
        ".inner-schedule-item"
      );
      listElementScheduleItem.forEach((scheduleItem) => {
        const input = scheduleItem.querySelector("input");
        const title = input.value;

        const textarea = scheduleItem.querySelector("textarea");
        const idTextarea = textarea.id;
        const description = tinymce.get(idTextarea).getContent();

        schedules.push({
          title: title,
          description: description,
        });
      });
      // End schedules
      const formData = new FormData();
      formData.append("name", name);
      formData.append("category", category);
      formData.append("position", position);
      formData.append("status", status);
      formData.append("featured", featured);
      formData.append("avatar", avatar);
      formData.append("priceAdult", priceAdult);
      formData.append("priceChildren", priceChildren);
      formData.append("priceBaby", priceBaby);
      formData.append("priceNewAdult", priceNewAdult);
      formData.append("priceNewChildren", priceNewChildren);
      formData.append("priceNewBaby", priceNewBaby);
      formData.append("stockAdult", stockAdult);
      formData.append("stockChildren", stockChildren);
      formData.append("stockBaby", stockBaby);
      formData.append("locations", JSON.stringify(locations));
      formData.append("locationsEnd", JSON.stringify(locationsEnd));
      formData.append("time", time);
      formData.append("vehicle", vehicle);
      formData.append("departureDate", departureDate);
      formData.append("information", information);
      formData.append("schedules", JSON.stringify(schedules));

      //Danh sách ảnh images
      if (filePondMulti.images.getFiles().length > 0) {
        filePondMulti.images.getFiles().forEach((item) => {
          formData.append("images", item.file);
        });
      }
      //End Danh sách ảnh images

      fetch(`/${pathAdmin}/tour/create`, {
        method: "POST",
        body: formData, // vì là form nên gửi trực tiếp được lên backends
      })
        .then((res) => res.json())
        .then((data) => {
          if (data.code == "error") {
            notify.error(data.message);
          }
          if (data.code == "success") {
            drawNotify(data.code, data.message);
            window.location.href = `/${pathAdmin}/tour/list`;
          }
        });
    });
}
// End Tour Create Form

// Tour Edit Form
const tourEditForm = document.querySelector("#tour-edit-form");
if (tourEditForm) {
  const validation = new JustValidate("#tour-edit-form");

  validation
    .addField("#name", [
      {
        rule: "required",
        errorMessage: "Vui lòng nhập tên tour!",
      },
    ])
    .onSuccess((event) => {
      const id = event.target.id.value;
      const name = event.target.name.value;
      const category = event.target.category.value;
      const position = event.target.position.value;
      const status = event.target.status.value;
      const avatars = filePond.avatar.getFiles();
      let avatar = null;
      if (avatars.length > 0) {
        avatar = avatars[0].file;
        const elementImageDefault =
          event.target.avatar.closest("[image-default]");
        const imageDefault = elementImageDefault.getAttribute("image-default");
        if (imageDefault.includes(avatar.name)) {
          avatar = undefined;
        }
      }
      const featured = event.target.featured.value;
      const priceAdult = event.target.priceAdult.value;
      const priceChildren = event.target.priceChildren.value;
      const priceBaby = event.target.priceBaby.value;
      const priceNewAdult = event.target.priceNewAdult.value;
      const priceNewChildren = event.target.priceNewChildren.value;
      const priceNewBaby = event.target.priceNewBaby.value;
      const stockAdult = event.target.stockAdult.value;
      const stockChildren = event.target.stockChildren.value;
      const stockBaby = event.target.stockBaby.value;
      const locations = [];
      const locationsEnd = [];
      const time = event.target.time.value;
      const vehicle = event.target.vehicle.value;
      const departureDate = event.target.departureDate.value;
      const information = tinymce.get("information").getContent();
      const schedules = [];

      // locations
      const listElementLocation = tourEditForm.querySelectorAll(
        'input[name="locations"]:checked'
      );
      listElementLocation.forEach((input) => {
        locations.push(input.value);
      });
      // End locations

      // locations
      const listElementLocationEnd = tourEditForm.querySelectorAll(
        'input[name="locationsEnd"]:checked'
      );
      listElementLocationEnd.forEach((input) => {
        locationsEnd.push(input.value);
      });
      // End locations

      // schedules
      const listElementScheduleItem = tourEditForm.querySelectorAll(
        ".inner-schedule-item"
      );
      listElementScheduleItem.forEach((scheduleItem) => {
        const input = scheduleItem.querySelector("input");
        const title = input.value;

        const textarea = scheduleItem.querySelector("textarea");
        const idTextarea = textarea.id;
        const description = tinymce.get(idTextarea).getContent();

        schedules.push({
          title: title,
          description: description,
        });
      });
      // End schedules

      // Tạo FormData
      const formData = new FormData();

      formData.append("name", name);
      formData.append("category", category);
      formData.append("position", position);
      formData.append("status", status);
      formData.append("avatar", avatar);
      formData.append("priceAdult", priceAdult);
      formData.append("priceChildren", priceChildren);
      formData.append("priceBaby", priceBaby);
      formData.append("priceNewAdult", priceNewAdult);
      formData.append("priceNewChildren", priceNewChildren);
      formData.append("priceNewBaby", priceNewBaby);
      formData.append("stockAdult", stockAdult);
      formData.append("stockChildren", stockChildren);
      formData.append("stockBaby", stockBaby);
      formData.append("locations", JSON.stringify(locations));
      formData.append("locationsEnd", JSON.stringify(locationsEnd));
      formData.append("time", time);
      formData.append("vehicle", vehicle);
      formData.append("departureDate", departureDate);
      formData.append("information", information);
      formData.append("schedules", JSON.stringify(schedules));
      formData.append("featured", featured);


      //Danh sách ảnh images
      if (filePondMulti.images.getFiles().length > 0) {
        filePondMulti.images.getFiles().forEach((item) => {
          formData.append("images", item.file);
        });
      }
      //End Danh sách ảnh images

      fetch(`/${pathAdmin}/tour/edit/${id}`, {
        method: "PATCH",
        body: formData,
      })
        .then((res) => res.json())
        .then((data) => {
          if (data.code == "error") {
            notify.error(data.message);
          }

          if (data.code == "success") {
            notify.success(data.message);
          }
        });
    });
}

// End Tour Edit Form

// Order Edit Form
const orderEditForm = document.querySelector("#order-edit-form");
if (orderEditForm) {
  const validation = new JustValidate("#order-edit-form");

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
    .addField("#phone", [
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
      const id = event.target.id.value;
      const fullName = event.target.fullName.value;
      const phone = event.target.phone.value;
      const note = event.target.note.value;
      const paymentMethod = event.target.paymentMethod.value;
      const paymentStatus = event.target.paymentStatus.value;
      const status = event.target.status.value;

      const dataFinal = {
        fullName: fullName,
        phone: phone,
        note: note,
        paymentMethod: paymentMethod,
        paymentStatus: paymentStatus,
        status: status,
      };

      fetch(`/${pathAdmin}/order/edit/${id}`, {
        method: "PATCH",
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
          }
        });
    });
}
// End Order Edit Form

// Setting Website Info Form
const settingWebsiteInfoForm = document.querySelector(
  "#setting-website-info-form"
);
if (settingWebsiteInfoForm) {
  const validation = new JustValidate("#setting-website-info-form");

  validation
    .addField("#websiteName", [
      {
        rule: "required",
        errorMessage: "Vui lòng nhập tên website!",
      },
    ])
    .addField("#email", [
      {
        rule: "email",
        errorMessage: "Email không đúng định dạng!",
      },
    ])
    .onSuccess((event) => {
      const websiteName = event.target.websiteName.value;
      const phone = event.target.phone.value;
      const email = event.target.email.value;
      const address = event.target.address.value;

      const logos = filePond.logo.getFiles();
      let logo = null;
      if (logos.length > 0) {
        logo = logos[0].file;
      }

      const favicons = filePond.favicon.getFiles();
      let favicon = null;
      if (favicons.length > 0) {
        favicon = favicons[0].file;
      }
      //const dataSection4 = event.target.dataSection4.value;

      const fomData = new FormData();
      fomData.append("websiteName", websiteName);
      fomData.append("phone", phone);
      fomData.append("email", email);
      fomData.append("address", address);
      fomData.append("logo", logo);
      fomData.append("favicon", favicon);
      //formData.append("dataSection4", dataSection4);

      fetch(`/${pathAdmin}/setting/website-info`, {
        method: "PATCH",
        body: fomData,
      })
        .then((res) => res.json())
        .then((data) => {
          if (data.code == "error") {
            notify.error(data.message);
          }
          if (data.code == "success") {
            notify.success(data.message);
          }
        });
    });
}
// End Setting Website Info Form

// Setting Account Admin Create Form
const settingAccountAdminCreateForm = document.querySelector(
  "#setting-account-admin-create-form"
);
if (settingAccountAdminCreateForm) {
  const validation = new JustValidate("#setting-account-admin-create-form");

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
        errorMessage: "Vui lòng nhập email!",
      },
      {
        rule: "email",
        errorMessage: "Email không đúng định dạng!",
      },
    ])
    .addField("#phone", [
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
    .addField("#positionCompany", [
      {
        rule: "required",
        errorMessage: "Vui lòng nhập chức vụ!",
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
        errorMessage: "Mật khẩu phải chứa ít nhất một chữ số!",
      },
      {
        validator: (value) => /[@$!%*?&]/.test(value),
        errorMessage: "Mật khẩu phải chứa ít nhất một ký tự đặc biệt!",
      },
    ])
    .onSuccess((event) => {
      const fullName = event.target.fullName.value;
      const email = event.target.email.value;
      const phone = event.target.phone.value;
      const role = event.target.role.value;
      const positionCompany = event.target.positionCompany.value;
      const status = event.target.status.value;
      const password = event.target.password.value;
      const avatars = filePond.avatar.getFiles();
      let avatar = null;
      if (avatars.length > 0) {
        avatar = avatars[0].file;
      }

      // console.log(fullName);
      // console.log(email);
      // console.log(phone);
      // console.log(role);
      // console.log(positionCompany);
      // console.log(status);
      // console.log(password);
      // console.log(avatar);

      const formData = new FormData();
      formData.append("fullName", fullName);
      formData.append("email", email);
      formData.append("phone", phone);
      formData.append("role", role);
      formData.append("positionCompany", positionCompany);
      formData.append("status", status);
      formData.append("password", password);
      formData.append("avatar", avatar);

      fetch(`/${pathAdmin}/setting/account-admin/create`, {
        method: "POST",
        body: formData, // vì là form nên gửi trực tiếp được lên backends
      })
        .then((res) => res.json())
        .then((data) => {
          if (data.code == "error") {
            notify.error(data.message);
          }
          if (data.code == "success") {
            drawNotify(data.code, data.message);
            window.location.reload();
          }
        });
    });
}
// End Setting Account Admin Create Form

// Setting Account Admin Edit Form
const settingAccountAdminEditForm = document.querySelector(
  "#setting-account-admin-edit-form"
);
if (settingAccountAdminEditForm) {
  const validation = new JustValidate("#setting-account-admin-edit-form");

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
        errorMessage: "Vui lòng nhập email!",
      },
      {
        rule: "email",
        errorMessage: "Email không đúng định dạng!",
      },
    ])
    .addField("#phone", [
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
    .addField("#positionCompany", [
      {
        rule: "required",
        errorMessage: "Vui lòng nhập chức vụ!",
      },
    ])

    .onSuccess((event) => {
      const id = event.target.id.value;
      const fullName = event.target.fullName.value;
      const email = event.target.email.value;
      const phone = event.target.phone.value;
      const role = event.target.role.value;
      const positionCompany = event.target.positionCompany.value;
      const status = event.target.status.value;
      const password = event.target.password.value;
      const avatars = filePond.avatar.getFiles();
      let avatar = null;
      if (avatars.length > 0) {
        avatar = avatars[0].file;
        const elementImageDefault =
          event.target.avatar.closest("[image-default]");
        if (elementImageDefault) {
          const imageDefault =
            elementImageDefault.getAttribute("image-default");
          if (imageDefault.includes(avatar.name)) {
            avatar = undefined;
          }
        }
      }

      // console.log(fullName);
      // console.log(email);
      // console.log(phone);
      // console.log(role);
      // console.log(positionCompany);
      // console.log(status);
      // console.log(password);
      // console.log(avatar);

      const formData = new FormData();
      formData.append("fullName", fullName);
      formData.append("email", email);
      formData.append("phone", phone);
      formData.append("role", role);
      formData.append("positionCompany", positionCompany);
      formData.append("status", status);
      formData.append("password", password);
      formData.append("avatar", avatar);

      fetch(`/${pathAdmin}/setting/account-admin/edit/${id}`, {
        method: "PATCH",
        body: formData,
      })
        .then((res) => res.json())
        .then((data) => {
          if (data.code == "error") {
            notify.error(data.message);
          }

          if (data.code == "success") {
            notify.success(data.message);
          }
        });
    });
}
// End Setting Account Admin Edit Form

// Setting Role Create Form
const settingRoleCreateForm = document.querySelector(
  "#setting-role-create-form"
);
if (settingRoleCreateForm) {
  const validation = new JustValidate("#setting-role-create-form");

  validation
    .addField("#name", [
      {
        rule: "required",
        errorMessage: "Vui lòng nhập tên nhóm quyền!",
      },
    ])
    .onSuccess((event) => {
      const name = event.target.name.value;
      const description = event.target.description.value;
      const permissions = [];

      // permissions
      const listElementPermission = settingRoleCreateForm.querySelectorAll(
        'input[name="permissions"]:checked'
      );
      listElementPermission.forEach((input) => {
        permissions.push(input.value);
      });
      // End permissions

      const dataFinal = {
        name: name,
        description: description,
        permissions: permissions,
      };

      fetch(`/${pathAdmin}/setting/role/create`, {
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
            window.location.reload();
          }
        });
    });
}
// End Setting Role Create Form

// Setting Role Edit Form
const settingRoleEditForm = document.querySelector("#setting-role-edit-form");
if (settingRoleEditForm) {
  const validation = new JustValidate("#setting-role-edit-form");

  validation
    .addField("#name", [
      {
        rule: "required",
        errorMessage: "Vui lòng nhập tên nhóm quyền!",
      },
    ])
    .onSuccess((event) => {
      const id = event.target.id.value;
      const name = event.target.name.value;
      const description = event.target.description.value;
      const permissions = [];

      // permissions
      const listElementPermission = settingRoleEditForm.querySelectorAll(
        'input[name="permissions"]:checked'
      );
      listElementPermission.forEach((input) => {
        permissions.push(input.value);
      });
      // End permissions

      const dataFinal = {
        name: name,
        description: description,
        permissions: permissions,
      };

      fetch(`/${pathAdmin}/setting/role/edit/${id}`, {
        method: "PATCH",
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
          }
        });
    });
}
// End Setting Role Edit Form

// End Setting Role Edit Form

// Profile Edit Form
const profileEditForm = document.querySelector("#profile-edit-form");
if (profileEditForm) {
  const validation = new JustValidate("#profile-edit-form");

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
        errorMessage: "Vui lòng nhập email!",
      },
      {
        rule: "email",
        errorMessage: "Email không đúng định dạng!",
      },
    ])
    .addField("#phone", [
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
      const email = event.target.email.value;
      const phone = event.target.phone.value;
      const avatars = filePond.avatar.getFiles();
      let avatar = null;
      if (avatars.length > 0) {
        avatar = avatars[0].file;
        const elementImageDefault =
          event.target.avatar.closest("[image-default]");
        if (elementImageDefault) {
          const imageDefault =
            elementImageDefault.getAttribute("image-default");
          if (imageDefault.includes(avatar.name)) {
            avatar = undefined;
          }
        }
      }
      // Tạo FormData
      const formData = new FormData();
      formData.append("fullName", fullName);
      formData.append("email", email);
      formData.append("phone", phone);
      formData.append("avatar", avatar);

      fetch(`/${pathAdmin}/profile/edit`, {
        method: "PATCH",
        body: formData,
      })
        .then((res) => res.json())
        .then((data) => {
          if (data.code == "error") {
            notify.error(data.message);
          }

          if (data.code == "success") {
            drawNotify(data.code, data.message);
            window.location.reload();
          }
        });

      // console.log(fullName);
      // console.log(email);
      // console.log(phone);
      // console.log(avatar);
    });
}
// End Profile Edit Form

// Profile Change Password Form
const profileChangePasswordForm = document.querySelector(
  "#profile-change-password-form"
);
if (profileChangePasswordForm) {
  const validation = new JustValidate("#profile-change-password-form");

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
    .addField("#confirmPassword", [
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
      //console.log(password);

      const dataFinal = {
        password: password,
      };

      fetch(`/${pathAdmin}/profile/change-password`, {
        method: "PATCH",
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
            window.location.href = `/${pathAdmin}/profile/edit`;
          }
        });
    });
}

//Sider làm phần acctive hiện lên khi click vào mục nào đó
const sider = document.querySelector(".sider");
if (sider) {
  const menuList = sider.querySelectorAll("a");
  //Lấy đường dẫn hiện tại của trang web (VD: /dashboard, /profile/change-password)
  //location.pathname không bao gồm domain hoặc query string, chỉ là phần đường dẫn chính.
  const pathNameCurrent = location.pathname;
  const splitPathNameCurrent = pathNameCurrent.split("/");

  menuList.forEach((item) => {
    const href = item.getAttribute("href");
    const splitHref = href.split("/");
    if (
      splitPathNameCurrent[1] == splitHref[1] &&
      splitPathNameCurrent[2] == splitHref[2]
    ) {
      item.classList.add("active");
    }
  });
}

// End Profile Change Password Form

// Logout
const buttonLogout = document.querySelector(".sider .inner-logout");
if (buttonLogout) {
  buttonLogout.addEventListener("click", () => {
    fetch(`/${pathAdmin}/account/logout`, {
      method: "POST",
    })
      .then((res) => res.json())
      .then((data) => {
        if (data.code == "error") {
          notify.error(data.message);
        }
        if (data.code == "success") {
          drawNotify(data.code, data.message);
          // nếu đăng ký thành công chuyển hướng nta sang trang khác
          window.location.href = `/${pathAdmin}/account/login`;
        }
      });
  });
}
//END Logout

// Button Delete
const listButtonDelete = document.querySelectorAll("[button-delete]");
if (listButtonDelete.length > 0) {
  listButtonDelete.forEach((button) => {
    button.addEventListener("click", () => {
      const dataApi = button.getAttribute("data-api");

      // Hiển thị hộp thoại xác nhận
      Swal.fire({
        title: "Bạn có chắc muốn xóa?",
        icon: "warning",
        showCancelButton: true,
        confirmButtonColor: "#d33",
        cancelButtonColor: "#3085d6",
        confirmButtonText: "Vẫn xóa",
        cancelButtonText: "Hủy không xóa",
      }).then((result) => {
        if (result.isConfirmed) {
          fetch(dataApi, {
            method: "PATCH",
          })
            .then((res) => res.json())
            .then((data) => {
              if (data.code == "error") {
                notify.error(data.message);
              }

              if (data.code == "success") {
                drawNotify(data.code, data.message);
                window.location.reload();
              }
            });
        }
      });
    });
  });
}
// End Button Delete

//Start filter-status làm phần bộ  lọc trạng thái trong quản lý danh sách
const filterStatus = document.querySelector("[filter-status]");
if (filterStatus) {
  //tạo đường dẫn bằng cách nhân bản đường dẫn đó nên
  const url = new URL(window.location.href);

  filterStatus.addEventListener("change", () => {
    const value = filterStatus.value;

    // nếu có gt value sẽ tạo thành đường dẫn : "...list?status=inactive"
    if (value) {
      url.searchParams.set("status", value);
    } else {
      url.searchParams.delete("status");
    }
    //gán lại đường link hiện tại bằng đường link đã sửa
    window.location.href = url.href;
  });

  //Hiển thị lựa chọn mặc định
  // lấy ra biến status trên url
  const valueCurrent = url.searchParams.get("status");
  if (valueCurrent) {
    filterStatus.value = valueCurrent;
  }
}
//end filter-status

//Start filter-created-by làm phần bộ  lọc Người tạo trong quản lý danh sách
const filterCreatedBy = document.querySelector("[filter-created-by]");
if (filterCreatedBy) {
  //tạo đường dẫn bằng cách nhân bản đường dẫn đó nên
  const url = new URL(window.location.href);

  filterCreatedBy.addEventListener("change", () => {
    const value = filterCreatedBy.value;

    // nếu có gt value sẽ tạo thành đường dẫn : "...list?status=inactive"
    if (value) {
      url.searchParams.set("createdBy", value);
    } else {
      url.searchParams.delete("createdBy");
    }
    //gán lại đường link hiện tại bằng đường link đã sửa
    window.location.href = url.href;
  });

  //Hiển thị lựa chọn mặc định
  // lấy ra biến status trên url
  const valueCurrent = url.searchParams.get("createdBy");
  if (valueCurrent) {
    filterCreatedBy.value = valueCurrent;
  }
}
//End filter-created-by

//Start filter-start-date làm phần bộ  lọc Người tạo trong quản lý danh sách
const filterStartDate = document.querySelector("[filter-start-date]");
if (filterStartDate) {
  //tạo đường dẫn bằng cách nhân bản đường dẫn đó nên
  const url = new URL(window.location.href);

  filterStartDate.addEventListener("change", () => {
    const value = filterStartDate.value;

    // nếu có gt value sẽ tạo thành đường dẫn : "...list?status=inactive"
    if (value) {
      url.searchParams.set("startDate", value);
    } else {
      url.searchParams.delete("startDate");
    }
    //gán lại đường link hiện tại bằng đường link đã sửa
    window.location.href = url.href;
  });

  //Hiển thị lựa chọn mặc định
  // lấy ra biến status trên url
  const valueCurrent = url.searchParams.get("startDate");
  if (valueCurrent) {
    filterStartDate.value = valueCurrent;
  }
}
//End filter-start-date

//Start filter-end-date làm phần bộ  lọc Người tạo trong quản lý danh sách
const filterEndDate = document.querySelector("[filter-end-date]");
if (filterEndDate) {
  //tạo đường dẫn bằng cách nhân bản đường dẫn đó nên
  const url = new URL(window.location.href);

  filterEndDate.addEventListener("change", () => {
    const value = filterEndDate.value;

    // nếu có gt value sẽ tạo thành đường dẫn : "...list?status=inactive"
    if (value) {
      url.searchParams.set("endDate", value);
    } else {
      url.searchParams.delete("endDate");
    }
    //gán lại đường link hiện tại bằng đường link đã sửa
    window.location.href = url.href;
  });

  //Hiển thị lựa chọn mặc định
  const valueCurrent = url.searchParams.get("endDate");
  if (valueCurrent) {
    filterEndDate.value = valueCurrent;
  }
}
//End filter-end-date

//Start filter-payment-method
const filterPaymentMethod = document.querySelector("[filter-payment-method]");

if (filterPaymentMethod) {
  const url = new URL(window.location.href);

  filterPaymentMethod.addEventListener("change", () => {
    const value = filterPaymentMethod.value;

    if (value) {
      // Nếu có giá trị (không phải tùy chọn mặc định), thêm tham số vào URL
      url.searchParams.set("paymentMethod", value);
    } else {
      // Nếu chọn tùy chọn mặc định ("Phương thức thanh toán"), xóa tham số
      url.searchParams.delete("paymentMethod");
    }

    // Tải lại trang với URL mới
    window.location.href = url.href;
  });
  const valueCurrent = url.searchParams.get("paymentMethod");
  if (valueCurrent) {
    filterPaymentMethod.value = valueCurrent;
  }
}
//End filter-payment-method

//Start filter-payment-status
const filterPaymentStatus = document.querySelector("[filter-payment-status]");

if (filterPaymentStatus) {
  const url = new URL(window.location.href);

  filterPaymentStatus.addEventListener("change", () => {
    const value = filterPaymentStatus.value;

    if (value) {
      // Nếu có giá trị, đặt tham số 'paymentStatus'
      url.searchParams.set("paymentStatus", value);
    } else {
      // Nếu chọn tùy chọn mặc định, xóa tham số
      url.searchParams.delete("paymentStatus");
    }

    // Tải lại trang với URL mới
    window.location.href = url.href;
  });
  const valueCurrent = url.searchParams.get("paymentStatus");
  if (valueCurrent) {
    filterPaymentStatus.value = valueCurrent;
  }
}
//End filter-payment-status

//Start Filter-category
const filterCategorySelect = document.querySelector("[filter-category]");

if (filterCategorySelect) {
  const url = new URL(window.location.href);

  filterCategorySelect.addEventListener("change", () => {
    const categoryId = filterCategorySelect.value;

    // 1. Cập nhật tham số truy vấn 'categoryId'
    if (categoryId) {
      url.searchParams.set("categoryId", categoryId);
    } else {
      url.searchParams.delete("categoryId");
    }

    // 2. Tải lại trang để Backend xử lý
    window.location.href = url.href;
  });

  // Code hiển thị lựa chọn mặc định
  const valueCurrent = url.searchParams.get("categoryId");
  if (valueCurrent) {
    filterCategorySelect.value = valueCurrent;
  }
}
//End Filter-category

// Start Filter-price-range
const filterPriceSelect = document.querySelector("[filter-price-range]");

if (filterPriceSelect) {
  // Khởi tạo URL ngay bên trong để đảm bảo lấy trạng thái mới nhất của trang
  const url = new URL(window.location.href);

  // Bắt sự kiện thay đổi
  filterPriceSelect.addEventListener("change", () => {
    const value = filterPriceSelect.value;

    if (value) {
      // Gán giá trị vào tham số 'price-range'
      url.searchParams.set("price-range", value);
    } else {
      // Xóa tham số nếu chọn tùy chọn mặc định
      url.searchParams.delete("price-range");
    }

    // Tải lại trang với URL mới
    window.location.href = url.href;
  });

  const valueCurrent = url.searchParams.get("price-range");
  if (valueCurrent) {
    filterPriceSelect.value = valueCurrent;
  }
}
//End Filter-price-range

//Filter-reset
const filterReset = document.querySelector("[filter-reset]");
if (filterReset) {
  const url = new URL(window.location.href);
  filterReset.addEventListener("click", () => {
    url.search = "";
    window.location.href = url.href;
  });
}
//End Filter-reset

//Check ALL
const checkAll = document.querySelector("[check-all]");
if (checkAll) {
  checkAll.addEventListener("click", () => {
    //console.log(checkAll.checked);
    const checkItemList = document.querySelectorAll("[check-item]");
    checkItemList.forEach((item) => {
      item.checked = checkAll.checked;
    });
  });
}
//End Check ALL

//Change-multi
const changeMulti = document.querySelector("[change-multi]");
if (changeMulti) {
  const API = changeMulti.getAttribute("data-api");
  //Tìm thẻ con của thẻ change-multi
  const select = changeMulti.querySelector("select");
  const button = changeMulti.querySelector("button");

  //Bắt sự kiện vào nút áp dụng
  button.addEventListener("click", () => {
    const option = select.value;
    const listInputChecked = document.querySelectorAll("[check-item]:checked"); //:checked là tự tìm danh sách ô input check r
    // console.log(option);
    // console.log(listInputChecked);
    if (option && listInputChecked.length > 0) {
      const ids = [];
      listInputChecked.forEach((input) => {
        const id = input.getAttribute("check-item"); // lấy giá trị của thuộc tính này
        ids.push(id);
      });

      const dataFinal = {
        option: option,
        ids: ids,
      };

      
      if (option == "delete") {
        Swal.fire({
          title: "Bạn có chắc muốn xóa?",
          text: "Hành động này của bạn sẽ không thể khôi phục lại.",
          icon: "warning",
          showCancelButton: true,
          confirmButtonColor: " #d33",
          cancelButtonColor: "#3085d6",
          confirmButtonText: "Vẫn xóa",
          cancelButtonText: "Hủy Không xóa",
        }).then((result) => {
          if (result.isConfirmed) {
            fetch(API, {
              method: "PATCH",
              headers: {
                "Content-Type": "application/json",
              }, //Cho server biết dữ liệu bạn gửi lên là dạng JSON
              body: JSON.stringify(dataFinal), //để chuyển object thành chuỗi JSON,
            })
              .then((res) => res.json()) //Chuyển kết quả trả về từ server (dạng JSON) thành JavaScript object
              .then((data) => {
                drawNotify(data.code, data.message);

                window.location.reload();
              });
          }
        });
      } else {
        fetch(API, {
          method: "PATCH", //Gửi dữ liệu mới lên server ,Khác với "GET" (chỉ lấy dữ liệu)
          headers: {
            "Content-Type": "application/json",
          }, //Cho server biết dữ liệu bạn gửi lên là dạng JSON
          body: JSON.stringify(dataFinal), //để chuyển object thành chuỗi JSON,
        })
          .then((res) => res.json()) //Chuyển kết quả trả về từ server (dạng JSON) thành JavaScript object
          .then((data) => {
            drawNotify(data.code, data.message);
            // nếu đăng ký thành công chuyển hướng nta sang trang khác
            window.location.reload();
          });
      }

      // sử dụng hàm fetch gửi dữ liệu lên back end
    }
  });

  // console.log(API);
}
//End chane-multi

//Search quản lý danh mục
const search = document.querySelector("[search]");
if (search) {
  const url = new URL(window.location.href);

  search.addEventListener("keyup", (event) => {
    if (event.code == "Enter") {
      const value = search.value;
      // nếu có gt value sẽ tạo thành đường dẫn : "...list?status=inactive"
      if (value) {
        url.searchParams.set("keyword", value);
      } else {
        url.searchParams.delete("keyword");
      }
      //gán lại đường link hiện tại bằng đường link đã sửa
      window.location.href = url.href;
    }
  });

  //Hiển thị lựa chọn mặc định
  const valueCurrent = url.searchParams.get("keyword");
  if (valueCurrent) {
    search.value = valueCurrent;
  }
}
//End Search

//Box-pagination
const boxPagination = document.querySelector("[box-pagination]");
if (boxPagination) {
  const url = new URL(window.location.href);

  boxPagination.addEventListener("change", () => {
    const value = boxPagination.value;
    if (value) {
      url.searchParams.set("page", value);
    } else {
      url.searchParams.delete("page");
    }
    window.location.href = url.href;
  });

  //Hiển thị lựa chọn mặc định
  const valueCurrent = url.searchParams.get("page");
  if (valueCurrent) {
    boxPagination.value = valueCurrent;
  }
}
//End box-pagination

// Button Undo
const listButtonUndo = document.querySelectorAll("[button-undo]");
if (listButtonUndo.length > 0) {
  listButtonUndo.forEach((button) => {
    button.addEventListener("click", () => {
      const dataApi = button.getAttribute("data-api");

      fetch(dataApi, {
        method: "PATCH",
      })
        .then((res) => res.json())
        .then((data) => {
          if (data.code == "error") {
            notify.error(data.message);
          }

          if (data.code == "success") {
            drawNotify(data.code, data.message);
            window.location.reload();
          }
        });
    });
  });
}
// End Button Undo

// Button Destroy
const listButtonDestroy = document.querySelectorAll("[button-destroy]");
if (listButtonDestroy.length > 0) {
  listButtonDestroy.forEach((button) => {
    button.addEventListener("click", () => {
      // Khi click vào nút xóa hiển a đoạn code trên
      Swal.fire({
        title: "Bạn có chắc muốn xóa?",
        text: "Hành động này của bạn sẽ không thể khôi phục lại.",
        icon: "warning",
        showCancelButton: true,
        confirmButtonColor: " #d33",
        cancelButtonColor: "#3085d6",
        confirmButtonText: "Vẫn xóa",
        cancelButtonText: "Hủy Không xóa",
      }).then((result) => {
        if (result.isConfirmed) {
          const dataApi = button.getAttribute("data-api");

          fetch(dataApi, {
            method: "DELETE",
          })
            .then((res) => res.json())
            .then((data) => {
              if (data.code == "error") {
                notify.error(data.message);
              }

              if (data.code == "success") {
                drawNotify(data.code, data.message);
                window.location.reload();
              }
            });
        }
      });
    });
  });
}
// End Button Destroy

// Lắng nghe sự kiện Lọc theo Nhóm Quyền
const filterRole = document.querySelector("[filter-role]");

if (filterRole) {
  const url = new URL(window.location.href);

  filterRole.addEventListener("change", () => {
    const value = filterRole.value;

    if (value) {
      // Nếu có giá trị, đặt tham số 'roleId' (phải khớp với tên query trong Controller)
      url.searchParams.set("roleId", value);
    } else {
      // Nếu chọn tùy chọn mặc định, xóa tham số
      url.searchParams.delete("roleId");
    }

    // Tải lại trang với URL mới
    window.location.href = url.href;
  });

  const valueCurrent = url.searchParams.get("roleId");
  if (valueCurrent) {
    filterRole.value = valueCurrent;
  }
}

//start filer-price-range
const boxFilter = document.querySelector("filter-price-range");
if (boxFilter) {
  //Tạo một URL đối tượng trỏ đến đường dẫn /search cùng domain hiện tại.
  const url = new URL(`${window.location.origin}/search`);

  const button = boxFilter.querySelector(".inner-button");

  const filterList = [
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


