var createError = require('http-errors');
var express = require('express');
var path = require('path');
var cookieParser = require('cookie-parser');
var logger = require('morgan');

var hbs = require('hbs');
var indexRouter = require('./app_server/routes/index');
var travelRouter = require('./app_server/routes/travel');
var usersRouter = require('./app_server/routes/users');

var db = require('./app_api/models/db');
db.connect().catch(function(error) {
  console.error('Unable to connect to MongoDB:', error.message);
});

var apiRouter = require('./app_api/routes');
var app = express();

// view engine setup
var viewsPath = path.join(__dirname, 'app_server', 'views');
app.set('views', viewsPath);
app.set('view engine', 'hbs');
app.set('view options', { layout: 'layouts/layout' });
hbs.registerPartials(path.join(viewsPath, 'partials'));

app.use(logger('dev'));
app.use(express.json());
app.use(express.urlencoded({ extended: false }));
app.use(cookieParser());


app.use('/api', apiRouter);
app.use('/', indexRouter);
app.use('/travel', travelRouter);
app.use(express.static(path.join(__dirname, 'public')));
app.use('/users', usersRouter);

// catch 404 and forward to error handler
app.use(function(req, res, next) {
  next(createError(404));
});

// error handler
app.use(function(err, req, res, next) {
  if (/^\/api(?:\/|$)/i.test(req.path)) {
    return res.status(err.status || 500).json({ message: 'Invalid API request.' });
  }
  // set locals, only providing error in development
  res.locals.message = err.message;
  res.locals.error = req.app.get('env') === 'development' ? err : {};

  // render the error page
  res.status(err.status || 500);
  res.render('error');
});

module.exports = app;
