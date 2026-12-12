// require là nhúng thay cho import
const express = require('express'); 
require('dotenv').config(); 
const path = require('path'); 
const mongoose = require('mongoose'); 
var cookieParser = require('cookie-parser'); 
const clinetRoutes = require('./routes/client/index.routes');
const dataBaseConfig = require('./config/database.config'); 
const adminRoutes = require('./routes/admin/index.routes'); 


const variableConfig = require('./config/variable.config');

const app = express(); 
const port = 2000;

dataBaseConfig.connect(); 


app.use(express.json());


app.use(cookieParser());


app.set('views', path.join(__dirname, 'views')); // _dirname là thư mục gốc có sẵn trong js
//Thiết lập template pug

app.set('view engine', 'pug'); 



app.use(express.static(path.join(__dirname, 'public'))); 


app.locals.pathAdmin = variableConfig.pathAdmin;


global.pathAdmin = variableConfig.pathAdmin;


app.use('/', clinetRoutes);

app.use(`/${variableConfig.pathAdmin}`, adminRoutes);

app.use('/tour', clinetRoutes);


app.listen(port, () => {
  console.log(`Website đang chạy trên cổg ${port}`);
});
