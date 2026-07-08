import { useEffect, useState } from "react";
import "./App.css";
import { getTasks, createTasks, updateTasks, deleteTasks } from "../api";

function App() {
  const [tasks, setTasks] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showModal, setShowModal] = useState(false);
  const [editing, setEditing] = useState(null);
  const [formData, setFormData] = useState({ title: "", text_task: "", status: "OPN" });

  useEffect(() => {
    async function fetchTasks() {
      try {
        setLoading(true);
        const data = await getTasks();
        setTasks(data);
      } catch (error) {
        console.error("Erro ao carregar tarefas:", error);
      } finally {
        setLoading(false);
      }
    }
    fetchTasks();
  }, []);

  function handleOpenCreateModal() {
    setEditing(null);
    setFormData({ title: "", text_task: "", status: "OPN" });
    setShowModal(true);
  }

  function handleOpenEditModal(task) {
    setEditing(task);
    setFormData({ title: task.title, text_task: task.text_task, status: task.status });
    setShowModal(true);
  }

  function handleCloseModal() {
    setShowModal(false);
    setEditing(null);
    setFormData({ title: "", text_task: "", status: "OPN" });
  }

  async function handleSaveTask() {
    try {
      if (editing) {
        const updated = await updateTasks(
          editing.id,
          formData.title,
          formData.text_task,
          formData.status,
        );
        setTasks(tasks.map((t) => (t.id === updated.id ? updated : t)));
      } else {
        const created = await createTasks(formData.title, formData.text_task);
        setTasks([...tasks, created]);
      }
      handleCloseModal();
    } catch (error) {
      console.error("Erro ao salvar tarefa:", error);
    }
  }

  async function handleDeleteTask(id) {
    if (!window.confirm("Tem certeza que deseja deletar esta tarefa?")) return;
    try {
      await deleteTasks(id);
      setTasks(tasks.filter((t) => t.id !== id));
    } catch (error) {
      console.error("Erro ao deletar tarefa:", error);
    }
  }

  const statusLabels = {
    OPN: "Em andamento",
    FIN: "Concluído",
  };

  const statusColors = {
    OPN: "bg-blue-100 text-blue-800",
    FIN: "bg-green-100 text-green-800",
  };

  return (
    <div className="h-full">
      <header className="bg-[#004696] h-25 flex flex-col justify-center items-center font-black text-white mb-3">
        <h1 className="text-[31px]">Lista de Tarefas</h1>
        <p>Anote aqui suas tarefas diárias</p>
      </header>

      <main className="flex flex-col items-center p-3 h-full gap-4">
        <div className="w-full max-w-200 flex justify-end">
          <button
            onClick={handleOpenCreateModal}
            className="font-extrabold text-[#ffffff] bg-[#004696] w-30 h-8 rounded-[10px] text-[15px] hover:bg-[#013774] hover:scale-105 transition-all cursor-pointer"
          >
            + Nova tarefa
          </button>
        </div>

        {loading ? (
          <p className="text-gray-500 mt-10">Carregando tarefas...</p>
        ) : tasks.length === 0 ? (
          <p className="text-gray-400 mt-10">Nenhuma tarefa encontrada.</p>
        ) : (
          <div className="w-full max-w-200 flex flex-col gap-3">
            {tasks.map((task) => (
              <div
                key={task.id}
                className="bg-[#f1f1f1] rounded-[10px] p-4 flex items-start justify-between gap-4"
              >
                <div className="flex-1">
                  <h3 className="font-bold text-lg text-[#004696]">{task.title}</h3>
                  <p className="text-gray-600 text-sm mt-1">{task.text_task}</p>
                  <span
                    className={`inline-block mt-2 text-xs font-semibold px-2 py-0.5 rounded-full ${
                      statusColors[task.status] || "bg-gray-100 text-gray-800"
                    }`}
                  >
                    {statusLabels[task.status] || task.status}
                  </span>
                </div>
                <div className="flex gap-2 shrink-0">
                  <button
                    onClick={() => handleOpenEditModal(task)}
                    className="bg-[#004696] text-white px-3 py-1 rounded-lg text-xs font-semibold hover:bg-[#013774] transition-all cursor-pointer"
                  >
                    Editar
                  </button>
                  <button
                    onClick={() => handleDeleteTask(task.id)}
                    className="bg-red-500 text-white px-3 py-1 rounded-lg text-xs font-semibold hover:bg-red-700 transition-all cursor-pointer"
                  >
                    Deletar
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </main>

      {showModal && (
        <div className="fixed inset-0 bg-black/40 flex items-center justify-center z-50">
          <div className="bg-white rounded-[15px] p-6 w-full max-w-md shadow-lg">
            <h2 className="text-xl font-bold text-[#004696] mb-4">
              {editing ? "Editar tarefa" : "Nova tarefa"}
            </h2>
            <div className="flex flex-col gap-3">
              <input
                type="text"
                placeholder="Título"
                value={formData.title}
                onChange={(e) => setFormData({ ...formData, title: e.target.value })}
                className="border border-gray-300 rounded-lg p-2 text-sm outline-none focus:border-[#004696]"
              />
              <textarea
                placeholder="Descrição"
                value={formData.text_task}
                onChange={(e) => setFormData({ ...formData, text_task: e.target.value })}
                className="border border-gray-300 rounded-lg p-2 text-sm resize-none h-24 outline-none focus:border-[#004696]"
              />
              {editing && (
                <select
                  value={formData.status}
                  onChange={(e) => setFormData({ ...formData, status: e.target.value })}
                  className="border border-gray-300 rounded-lg p-2 text-sm outline-none focus:border-[#004696]"
                >
                  <option value="OPN">Em andamento</option>
                  <option value="FIN">Concluída</option>
                </select>
              )}
            </div>
            <div className="flex justify-end gap-2 mt-5">
              <button
                onClick={handleCloseModal}
                className="px-4 py-2 text-sm font-semibold text-gray-600 hover:text-gray-800 transition-all cursor-pointer"
              >
                Cancelar
              </button>
              <button
                onClick={handleSaveTask}
                className="bg-[#004696] text-white px-5 py-2 rounded-[10px] text-sm font-bold hover:bg-[#013774] transition-all cursor-pointer"
              >
                {editing ? "Atualizar" : "Criar"}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

export default App;
