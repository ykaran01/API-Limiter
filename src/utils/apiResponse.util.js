class ApiResponse {
    constructor(statusCode,data,message){
        this.code = statusCode || 200,
        this.data =  data,
        this.message = message,
        this.success = true
    }
}

export {ApiResponse}