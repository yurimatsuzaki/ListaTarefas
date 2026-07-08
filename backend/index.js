require('dotenv').config();

const express = require('express');
const cors = require('cors');
const { Pool } = require('pg');

const app = express();
const PORT = process.env.PORT || 3000;

app.use(express.json());
app.use(cors());

const pool = new Pool({
    user: process.env.DB_USER,
    host: process.env.DB_HOST,
    database: process.env.DB_DATABASE,
    password: process.env.DB_PASSWORD,
    port: process.env.DB_PORT,
});

app.get('/', async (req, res) => {
    try{
        const resultado = await pool.query('SELECT * FROM tasks;');
        res.status(200).json(resultado.rows);
    } catch (erro){
        console.error(erro);
        res.status(500).send("ERRO NO SERVIDOR.");
    }
});

app.post('/post', async (req, res) => {
    const {title, text_task} = req.body
    try{
        const query = 'INSERT INTO tasks (title, text_task) VALUES ($1, $2) RETURNING *;'
        const resultado = await pool.query(query, [title, text_task]);
        res.status(201).json(resultado.rows[0]);
    } catch (erro){
        console.error(erro);
        res.status(500).send("ERRO AO INSERIR A TAREFA.");
    }
});

app.put('/tasks/:id', async (req, res) => {
    const { id } = req.params;
    const { title, text_task, status } = req.body;
    try {
        const query = 'UPDATE tasks SET title = $1, text_task = $2, status = $3 WHERE id = $4 RETURNING *;'
        const resultado = await pool.query(query, [title, text_task, status, id]);

        if(resultado.rows.length === 0){
            return res.status(404).send('Tarefa não encontrada.');
        }

        res.json(resultado.rows[0]);
    }
    catch(erro){
        console.error(erro);
        res.status(500).send('Erro ao atualizar tarefa');
    }
});

app.delete('/tasks/:id', async (req, res) => {
    const { id } = req.params;
    try {
        const query = 'DELETE FROM tasks WHERE id = $1 RETURNING *;';
        const resultado = await pool.query(query, [id]);

        if(resultado.rows.length === 0){
            return res.status(404).json({ erro: 'Tarefa não encontrada para exclusão.' });
        }

        res.json({ 
            mensagem: `Tarefa com o ID ${id} foi deletada com sucesso!`,
            tarefaDeletada: resultado.rows[0]
        });
    }
    catch(erro){
        console.error(erro);
        res.status(500).json({ erro: 'Erro ao deletar tarefa' });
    }
});

app.listen(PORT, () => {
    console.log(`Servidor rodando em http://localhost:${PORT}`);
});