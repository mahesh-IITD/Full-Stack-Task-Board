import {model, Schema} from "mongoose"
interface IBOOK {
    name: string,
    author: string,
    year: number,
}

const bookSchema = new Schema<IBOOK>({
    name : {
        type : String,
        required: true,
        trim: true,
    },
    author : {
        type : String,
        required: true,
        trim: true,
    },
    year : {
        type : Number,
        required: true,
        trim: true,
    }

})

const Book = model<IBOOK>("Book", bookSchema)

export{IBOOK, Book}
