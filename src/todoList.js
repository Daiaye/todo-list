import { Project } from "./project.js";
import { Todo } from "./todo.js";

class TodoList {
    constructor() {
        this.todos = [];
        this.projects = [];
    }

    add(title, description, dueDate, priority) {
        const todoId = crypto.randomUUID();
        const todo = new Todo(todoId, title, description, dueDate, priority);
        this.todos.push(todo);
        return todo;
    }

    delete(id) {
        this.todos = this.todos.filter((todo) => todo.id !== id);
    }

    find(id) {
        return this.todos.find((todo) => todo.id === id);
    }

    createProject(title) {
        const projectId = crypto.randomUUID();
        const project = new Project(projectId, title);
        this.projects.push(project);
    }
}

export { TodoList };