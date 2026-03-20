import Fastify from 'fastify'
import { Pool } from 'pg'

const server = Fastify()

const sql = new Pool({
    user: "postgres",
    password: "senai",
    host: "localhost",
    port: 5432,
    database: "receitas"
})

server.get('/usuario', async () => {
    const resultado = await sql.query('SELECT * FROM usuario')
    return resultado.rows
})

server.post('/usuario', async (request, reply) => {

    const { nome, email, senha } = request.body

    if (!nome || !email || !senha){
        return reply.status(400).send({ error: 'Nome, email ou senha inválidos' })
    }

    await sql.query(
        'INSERT INTO usuario (nome, email, senha) VALUES ($1, $2, $3)',
        [nome, email, senha]
    )

    reply.status(201).send({ mensagem: 'Usuário criado!' })
})

server.post('/login', async (request, reply) => {

    const { email, senha } = request.body

    if (!email || !senha){
        return reply.status(400).send({ error: 'Dados inválidos' })
    }

    const resultado = await sql.query(
        'SELECT * FROM usuario WHERE email = $1 AND senha = $2',
        [email, senha]
    )

    if (resultado.rows.length === 0){
        return reply.status(401).send({ error: 'Credenciais inválidas' })
    }

    return resultado.rows[0]
})

server.put('/usuario/:id', async (request, reply) => {

    const id = request.params.id
    const { nome, senha } = request.body

    if (!nome || !senha){
        return reply.status(400).send({ error: 'Nome ou senha inválidos' })
    }

    const existe = await sql.query(
        'SELECT * FROM usuario WHERE id = $1',
        [id]
    )

    if (existe.rows.length === 0){
        return reply.status(404).send({ error: 'Usuário não existe' })
    }

    await sql.query(
        'UPDATE usuario SET nome = $1, senha = $2 WHERE id = $3',
        [nome, senha, id]
    )

    return { mensagem: 'Usuário atualizado' }
})

server.delete('/usuario/:id', async (request, reply) => {

    const id = request.params.id

    await sql.query(
        'DELETE FROM usuario WHERE id = $1',
        [id]
    )

    reply.status(204).send()
})

server.post('/chamado', async (request, reply) => {

    const { titulo, descricao, responsavel_id } = request.body

    if (!titulo || !responsavel_id){
        return reply.status(400).send({ error: 'Dados inválidos' })
    }

    await sql.query(
        'INSERT INTO chamado (titulo, descricao, responsavel_id) VALUES ($1, $2, $3)',
        [titulo, descricao, responsavel_id]
    )

    reply.status(201).send({ mensagem: 'Chamado criado!' })
})

server.get('/chamado/responsavel/:id', async (request) => {

    const id = request.params.id

    const resultado = await sql.query(
        'SELECT * FROM chamado WHERE responsavel_id = $1',
        [id]
    )

    return resultado.rows
})

server.get('/chamado/:id', async (request, reply) => {

    const id = request.params.id

    const resultado = await sql.query(
        'SELECT * FROM chamado WHERE id = $1',
        [id]
    )

    if (resultado.rows.length === 0){
        return reply.status(404).send({ error: 'Chamado não encontrado' })
    }

    return resultado.rows[0]
})

server.put('/chamado/:id', async (request, reply) => {

    const id = request.params.id
    const { titulo, descricao, responsavel_id } = request.body

    const existe = await sql.query(
        'SELECT * FROM chamado WHERE id = $1',
        [id]
    )

    if (existe.rows.length === 0){
        return reply.status(404).send({ error: 'Chamado não existe' })
    }

    await sql.query(
        'UPDATE chamado SET titulo = $1, descricao = $2, responsavel_id = $3 WHERE id = $4',
        [titulo, descricao, responsavel_id, id]
    )

    return { mensagem: 'Chamado atualizado' }
})

server.delete('/chamado/:id', async (request, reply) => {

    const id = request.params.id

    await sql.query(
        'DELETE FROM chamado WHERE id = $1',
        [id]
    )

    reply.status(204).send()
})

server.listen({
    port: 3000
})