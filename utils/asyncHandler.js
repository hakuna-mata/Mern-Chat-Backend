module.exports.asyncHandler = (handlerFunc) => {
  return function (req, res, next) {
    Promise.resolve(handlerFunc(req, res, next)).catch((err) => next(err));
  };
};
