const URL = import.meta.env.VITE_API_URL || "/api";

export async function getTasks() {
    const response  = await fetch(`${URL}/`);
    if(!response.ok) throw new Error("Erro ao buscar tarefas");
    return response.json();
}

export async function createTasks(title, text_task) {
    const response = await fetch(`${URL}/post`, {
        method:"POST",
        headers:{"Content-Type":"application/json"},
        body: JSON.stringify({title, text_task}),
    });
    if(!response.ok) Error("Erro ao criar tarefa");
    return response.json();
}

export async function updateTasks(id, title, text_task, status) {
    const response = await fetch(`${URL}/tasks/${id}`, {
        method:"PUT",
        headers: {"Content-Type":"application/json"},
        body:JSON.stringify({title, text_task, status}), 
    });
    if (!response.ok) throw new Error("Erro ao atualizar tarefa");
    return response.json();
}

export async function deleteTasks(id) {
    const response = await fetch(`${URL}/tasks/${id}`, {
        method:"DELETE", 
    });
    if (!response.ok) throw new Error("Erro ao deletar tarefa");
    return response.json();
}
