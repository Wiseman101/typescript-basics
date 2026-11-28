import express, { type Request, type Response } from "express";

const app = express();
app.use(express.json());

enum TaskStatus {
    NotStarted = "Not started",
    InProgess = "In progress",
    Done = "Done"
}

interface Task { id: number; title: string; description: string; status : TaskStatus}
let tasks: Task[] = [];

app.get("/tasks", (req:Request,res:Response) => {
    res.json(tasks);
});

app.get("/tasks/:id", (req:Request,res:Response) => {
    const task = tasks.find((u) => u.id === Number(req.params.id));
    if(!task) return res.status(404).json({
        success : false,
        message : `Oooh sorry, we don't have the requested task id in our memory`
    });
    return res.json({
        success : true,
        data : task
    })
});

app.post("/tasks/add", (req:Request,res:Response) => {
    const {title,description} = req.body;
    if(!title || !description ) return res.status(400).json({
        success : false,
        message : "All fields are required"
    });
    const task = {
        id : tasks.length + 1, 
        title,
        description,
        status : TaskStatus.NotStarted,
        createdAt : new Date().toDateString()
    };
    tasks.push(task);
    return res.status(201).json({
        success : true,
        message : "Task added successful",
        data : task
    });
});

function checkStatus(value : unknown) : value is TaskStatus {
    return typeof value === "string" && Object.values(TaskStatus).includes(value as TaskStatus);
}
app.patch("/tasks/update/:id", (req:Request, res:Response) => {
    const task = tasks.find((u) => u.id === Number(req.params.id));
    if(!task) return res.status(404).json({
        success : false,
        message : `Oooh sorry, we don't have the requested task id in our memory`
    });

    const {status} = req.body;
    if(status !== undefined && !checkStatus(status))
        return res.status(404).json({
            success : false,
            message : `Invalid task status. Must include either of these ${Object.values(TaskStatus)}`
    });
    Object.assign(task,req.body);
    return res.json({
        success : true,
        message : "Updated task id " + task.id + " successfully"
    });
});

app.delete("/tasks/:id", (req:Request, res:Response) => {
    const deleted = tasks.find((u) => u.id === Number(req.params.id));
    if(!deleted) return res.status(404).json({
        success : false,
        message : "Seems like made a mistake. You wanted to delete a task that doesn't exist. Try again"
    });
    tasks = tasks.filter((u) => u.id !== deleted.id);
    return res.status(204).json({
        success : true
    })  
})


app.listen(3000, () => console.log("App live on http://localhost:3000"));   