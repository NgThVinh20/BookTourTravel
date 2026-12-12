const route = require('express').Router();
const tourControllers = require('../../controllers/admin/tour.controllers');
const multer = require('multer'); // nhúng multer
const cloudinaryHelper = require('../../helpers/cloudinary.helper'); //nhúng
const tourValidate = require('../../validates/admin/tour.validate');
const authMiddleware = require('../../middlewares/admin/auth.middleware');
const upload = multer({ storage: cloudinaryHelper.storage }); // khởi tạo multer

route.get('/list', authMiddleware.checkPermission('tour-view'), tourControllers.tourList);

route.get('/create', authMiddleware.checkPermission('tour-create'), tourControllers.tourCreate);

route.post(
  '/create',
  authMiddleware.checkPermission('tour-create'),
  upload.fields([
    { name: 'avatar', maxCount: 1 },
    { name: 'images', maxCount: 10 },
  ]),
  tourValidate.tourCreatePost,
  tourControllers.tourCreatePost
);

route.get('/trash', authMiddleware.checkPermission('tour-trash'), tourControllers.tourTrash);

route.get('/edit/:id', authMiddleware.checkPermission('tour-edit'), tourControllers.tourEdit);

route.patch(
  '/edit/:id',
  authMiddleware.checkPermission('tour-edit'),
  upload.fields([
    { name: 'avatar', maxCount: 1 },
    { name: 'images', maxCount: 10 },
  ]),
  tourValidate.tourCreatePost,
  tourControllers.tourEditPatch
);

route.patch('/delete/:id', authMiddleware.checkPermission('tour-delete'), tourControllers.tourDeletePatch);

route.patch('/undo/:id', authMiddleware.checkPermission('tour-undo'), tourControllers.tourUndoPatch);

route.delete('/destroy/:id', authMiddleware.checkPermission('tour-destroy'), tourControllers.tourDestroyPatch);

route.patch('/change-multi', authMiddleware.checkPermission('tour-delete'), tourControllers.changeMultiPatch);

module.exports = route;
