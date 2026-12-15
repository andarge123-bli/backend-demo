//* step 1: import pakages
const express = require("express")
const mysql = require("mysql2/promise")
const dotenv = require("dotenv")
dotenv.config()
const cors = require("cors")

//* step 2 : initialize express server
const app = express()

//* step 7: middleware
app.use(cors())
app.use(express.urlencoded({extended:true})) 
app.use(express.json())

//* step 3: configer database
const myDbConnection = mysql.createPool(
    {
        port:process.env.DB_PORT,
        database:process.env.DB_NAME,
        password:process.env.DB_PASSWORD,
        user: process.env.DA_USER,
        allowPublicKeyRetrieval:true
    }
)
//* step 5: test
app.get("/test", (req, res) => {
    res.send("backend is working ..")
})

//* step 6:create table
app.get("/createTable", async (req, res) => {
    try {
        const createTableQuery = `CREATE TABLE IF NOT EXISTS person(name varchar(50) ,id int AUTO_INCREMENT PRIMARY key,age int CHECK(age>18))`
        const [result] = await myDbConnection.query(createTableQuery)
        
        res.send("table created successfully")
        console.log(result);
     } catch (error) {
        console.log("error:", error);
        res.status(500).json({
            message:"error creating table",error:error.message
        })
    }
})

//* step 8: insert value
app.post("/insert", async (req, res) => {
    try {
        const { name, age } = req.body
        if (!name || !age) {
            return res.status(400).json({
                message:"name and age are required"
            })
        }
    const insertQuery=`INSERT INTO person(name, age) VALUES (?,?)`
    const [result] = await myDbConnection.query(insertQuery,[name,age])
        res.status(201).json({
            message: "inserted successfully",
            insertedId:result.insertId
    })
    } catch (error) {
        console.log("error:",error.message);
        res.status(500).json({
            message:"database error", error:error.message
        })
    }   
})

//*step 9: update value
app.patch("/update", async (req, res) => {
    try {
        const { id,name } = req.body
        if (!id || !name) {
            return res.status(400).json({
                message:"id and name is required"
            })
        }
        const updateQuery = `UPDATE person SET name = ? WHERE id = ?`
        const [result] = await myDbConnection.query(updateQuery, [name, id])

        if (result.affectedRows === 0) {
            return res.status(404).json({
                message:"person not found"
            })
        }

        res.status(200).json({
            message: "updated successfully",
        })
        console.log(result)

    } catch (error) {
        res.status(500).json({
            message: "database error",
            error:error.message
        })
    }
})


//* step 4: setup server and db
async function startServer() {
    try {
        const connection = await myDbConnection.getConnection()
        console.log("database connected successfully");
        connection.release()

        app.listen(4000, () => {
            console.log("backend is list... http://localhost:4000");
        })

    } catch (error) {
        console.log("error :", error.message);
    }
}
startServer()

