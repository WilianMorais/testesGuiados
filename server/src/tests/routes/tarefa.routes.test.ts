jest.mock('../../middlewares/autenticacao.middleware', () => ({
    autenticar: (req: any, res: any, next: any) => {
        req.usuarioId = usuarioTeste.id ?? 1;
        next();
    },
}));

import { StatusCodes } from 'http-status-codes';
import request from 'supertest';
import app from '../../app';
import { prisma } from '../../utils/prisma';
import {
    configurarBancoDeTeste,
    desconectarBancoDeTeste,
    usuarioTeste,
} from '../setup.test.db';

beforeAll(async () => {
    await configurarBancoDeTeste();
});

afterAll(async () => {
    await desconectarBancoDeTeste();
});

describe('POST /api/tarefas', () => {
    it('deve criar uma tarefa com dados válidos e retornar 201', async () => {
        const novaTarefa = {
            titulo: 'Estudar Jest',
            descricao: 'Aprender a escrever testes unitários',
            prioridade: 'high',
        };

        const response = await request(app)
            .post('/api/tarefas')
            .send(novaTarefa);

        expect(response.status).toBe(StatusCodes.CREATED);
        expect(response.body.titulo).toBe('Estudar Jest');
        expect(response.body.descricao).toBe('Aprender a escrever testes unitários');
        expect(response.body.prioridade).toBe('high');
        expect(response.body).toHaveProperty('id');
        expect(response.body).toHaveProperty('criadaEm');
        expect(response.body.usuarioId).toBe(usuarioTeste.id);

        const tarefaNoBanco = await prisma.tarefa.findFirst({
            where: { titulo: 'Estudar Jest' },
        });
        expect(tarefaNoBanco).not.toBeNull();
    });
});

describe('GET /api/tarefas', () => {
    it('deve listar as tarefas do usuário', async () => {
        await request(app)
            .post('/api/tarefas')
            .send({ titulo: 'Tarefa para listar', prioridade: 'low' });

        const response = await request(app)
            .get('/api/tarefas'); // ← rota correta

        expect(response.status).toBe(StatusCodes.OK); // ← 200
        expect(Array.isArray(response.body)).toBe(true);
        expect(response.body.length).toBeGreaterThan(0); // ← mínimo 1
    });
});

describe('GET /api/tarefas/:id', () => {
    it('deve retornar 404 para tarefa inexistente', async () => {
        const response = await request(app)
            .get('/api/tarefas/99999');

        expect(response.status).toBe(StatusCodes.NOT_FOUND); // ← 404
        expect(response.body).toHaveProperty('message');     // ← campo de erro
    });
});

describe('PUT /api/tarefas/:id', () => {
    it('deve atualizar o título da tarefa e retornar 200', async () => {
        const { body } = await request(app)
            .post('/api/tarefas')
            .send({ titulo: 'Título Original', prioridade: 'low' });

        const response = await request(app)
            .put(`/api/tarefas/${body.id}`)
            .send({ titulo: 'Título Atualizado' });

        expect(response.status).toBe(StatusCodes.OK);
        expect(response.body.titulo).toBe('Título Atualizado');
    });
});

describe('DELETE /api/tarefas/:id', () => {
    it('deve deletar a tarefa e retornar 204', async () => {
        const { body } = await request(app)
            .post('/api/tarefas')
            .send({ titulo: 'Tarefa a Deletar', prioridade: 'low' });

        const deleteResponse = await request(app)
            .delete(`/api/tarefas/${body.id}`);

        expect(deleteResponse.status).toBe(StatusCodes.NO_CONTENT); // ← 204

        const getResponse = await request(app)
            .get(`/api/tarefas/${body.id}`);

        expect(getResponse.status).toBe(StatusCodes.NOT_FOUND); // ← 404
    });
});

describe('POST /api/tarefas com título inválido', () => {
    it('deve retornar erro para título começando com número', async () => {
        const response = await request(app)
            .post('/api/tarefas')
            .send({ titulo: '1 Tarefa inválida', prioridade: 'low' });

        expect(response.status).toBe(StatusCodes.BAD_REQUEST); // ← 400
        expect(response.body).toHaveProperty('message');
    });
});
