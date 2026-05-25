import {
  formatarPrioridade,
  estaAtrasada,
  diasParaVencimento,
  validarEmail,
  calcularEstatisticas,
} from '../../utils/tarefa.utils';

describe('formatarPrioridade', () => {
  it('deve retornar "Baixa" para prioridade "low"', () => {
    const entrada = 'low';
    const resultado = formatarPrioridade(entrada);
    expect(resultado).toBe('Baixa');
  });

  it('deve retornar "Média" para prioridade "medium"', () => {
    const resultado = formatarPrioridade('medium');
    expect(resultado).toBe('Média');
  });

  it('deve retornar "Alta" para prioridade "high"', () => {
    const resultado = formatarPrioridade('high');
    expect(resultado).toBe('Alta');
  });

  it('deve retornar "Desconhecida" para valor não mapeado', () => {
    const resultado = formatarPrioridade('urgente');
    expect(resultado).toBe('Desconhecida');
  });

  it('deve retornar "Desconhecida" para string vazia', () => {
    const resultado = formatarPrioridade('');
    expect(resultado).toBe('Desconhecida');
  });
});

describe('estaAtrasada', () => {
  const hoje = new Date('2025-06-15');

  it('deve retornar true para tarefa não concluída com data passada', () => {
    const tarefa = {
      dataVencimento: new Date('2025-06-10'),
      concluida: false,
    };
    const resultado = estaAtrasada(tarefa, hoje);
    expect(resultado).toBe(true);
  });

  it('deve retornar false para tarefa concluída mesmo com data passada', () => {
    const tarefa = {
      dataVencimento: new Date('2025-06-10'),
      concluida: true,       // ← tarefa concluída
    };
    const resultado = estaAtrasada(tarefa, hoje);
    expect(resultado).toBe(false); // ← concluída não é "atrasada"
  });

  it('deve retornar false para tarefa sem data de vencimento', () => {
    const tarefa = {
      dataVencimento: null,  // ← sem data
      concluida: false,
    };
    const resultado = estaAtrasada(tarefa, hoje);
    expect(resultado).toBe(false);
  });

  it('deve retornar false para tarefa com data futura', () => {
    const tarefa = {
      dataVencimento: new Date('2025-06-20'), // ← data futura
      concluida: false,
    };
    const resultado = estaAtrasada(tarefa, hoje); // ← chamada correta
    expect(resultado).toBe(false);
  });
});

describe('diasParaVencimento', () => {
  const agora = new Date('2025-06-15');

  it('deve retornar 5 para tarefa com vencimento daqui a 5 dias', () => {
    const resultado = diasParaVencimento(new Date('2025-06-20'), agora);
    expect(resultado).toBe(5);
  });

  it('deve retornar valor negativo para tarefa vencida há 3 dias', () => {
    const resultado = diasParaVencimento(new Date('2025-06-12'), agora);
    expect(resultado).toBeLessThan(0);
  });

  it('deve retornar null para tarefa sem data de vencimento', () => {
    const resultado = diasParaVencimento(null, agora);
    expect(resultado).toBeNull();
  });

  it('deve retornar 0 para tarefa com vencimento hoje', () => {
    const resultado = diasParaVencimento(new Date('2025-06-15'), agora);
    expect(resultado).toBe(0);
  });
});
