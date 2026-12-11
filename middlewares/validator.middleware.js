const{ ApiError } = require("../utils/api-error")


const{validationResult} = require("express-validator")

module.exports.validate = (req,res,next)=>{
    let errors = validationResult(req)
    if(errors.isEmpty()){
        return next()
    }
    let extractedErrors = []

    errors.array().forEach((err) => {
    extractedErrors.push({
      [err.path]: err.msg
    });
  });

    console.log(extractedErrors)
    throw new ApiError(422,"Received data not valid",extractedErrors)
}