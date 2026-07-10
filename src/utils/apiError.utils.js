class ApiError extends Error{
    constructor(
        Statuscode,
        message,
        error = []
    ){
        super(message)
        this.data = null
        this.error = error
        this.statusCode = Statuscode;
        this.success = false

    }
}

export {ApiError}