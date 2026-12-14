import "./styles.css";
import { DisplayController } from "./render.js";
import { TodoList } from "./todoList.js";

const todoList = new TodoList();
todoList.add(
    "apply for jobs",
    "get a job lil bro",
    "2026-09-09",
    "High",
);

todoList.add(
    "practice interviews",
    "prepare for interviews",
    "2025-09-09",
    "High",
);

const displayController = new DisplayController(todoList);
displayController.updateScreen();
