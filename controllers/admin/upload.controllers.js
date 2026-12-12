module.exports.imagePost = async (req, res) => {
  //console.log(req.file);
  res.json({
    location: req.file.path,
  });
};
