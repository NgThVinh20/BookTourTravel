const route = require('express').Router();
const contactControllers = require('../../controllers/admin/contact.controllers');


route.get('/list', contactControllers.contactList)

route.delete('/delete/:id', contactControllers.contactDeletePatch);

route.patch('/change-multi', contactControllers.changeMultiPatch);

module.exports = route;