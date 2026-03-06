const express = require('express')
const pool = require('./config/database')

const app = express()

app.use(express.json())

const queryAsync = (sql, values = []) => {
    return new Promise ((resolve, reject) => {
        pool.query(sql, values, (err, results) => {
            if(err) reject(err)
                else resolve(results)
        })
    })
}

app.get('/', (req,res) => {
    res.send("API CINEMA")
})

app.get('/filme', async (req, res) => {
    try{
        const filme = await queryAsync('SELECT * FROM filme')
        res.json({
            sucesso: true,
            dados: filme,
            total: filme.length
        })
    } catch (erro) {
        console.error('erro ao listar filme:', erro)
        res.status(500).json ({
            sucesso: false,
            mensagem: 'erro ao listar filme',
            erro: erro.message
        })
    }
})


app.get('/filme', (req,res) => {
    pool.query('SELECT * FROM filme', (err, results) =>{
        res.json(results)
    })
})

app.get('/filme/:id', (req,res) => {
    const {id} = req.params

    pool.query('SELECT * FROM filme WHERE id = ?', [id],(err, results) =>{
        res.json(results)
    })
})


app.get('/filmes/:id', async (req,res) => {
    try{
        const {id} = req.params

        if(!id || isNaN(id)){
            return res.status(400).json({
                sucesso: false,
                mensagem: 'ID de filme inválido'
            })
        }

        const filme = await queryAsync('SELECT * FROM filme WHERE id = ?', [id])

        if(filme.length === 0){
            return res.status(404).json({
                sucesso: false,
                mensagem: 'Filme não encontrado'
            })
        }

        res.json({
            sucesso: true,
            dados: filme[0]
        })
    } catch (erro) {
        console.error('Erro ao listar filmes:', erro)
        res.status(500).json({
            sucesso: false,
            mensagem: 'Erro ao listar filmes',
            erro: erro.message
        })
    }
   
})

module.exports = app