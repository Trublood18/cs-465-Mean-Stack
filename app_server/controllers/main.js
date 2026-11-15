exports.index = function(req, res) {
  res.render('index', { title: 'Travlr Getaways', isHome: true });
};
