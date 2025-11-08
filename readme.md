# 🤖 Bot WhatsApp com LMStudio

Bot inteligente de WhatsApp integrado com LMStudio para respostas de IA local, com suporte a base de conhecimento personalizada e histórico de conversação.

## 📋 Índice

- [Características](#características)
- [Pré-requisitos](#pré-requisitos)
- [Instalação](#instalação)
- [Configuração](#configuração)
- [Uso](#uso)
- [Comandos Disponíveis](#comandos-disponíveis)
- [Estrutura do Projeto](#estrutura-do-projeto)
- [Solução de Problemas](#solução-de-problemas)

## ✨ Características

- 🔐 **Sistema de autorização** por números de WhatsApp
- 🧠 **Integração com LMStudio** para IA local
- 📚 **Base de conhecimento customizável** através de arquivos .txt e .json
- 💬 **Histórico de conversação** por usuário
- 🌍 **Suporte multi-idioma** configurável por usuário
- ⚡ **Respostas contextualizadas** baseadas no histórico
- 🔄 **Reconexão automática** em caso de desconexão

## 🔧 Pré-requisitos

- **Node.js** (versão 14 ou superior)
- **LMStudio** instalado e em execução
- Uma conta de **WhatsApp** ativa
- **Git** (opcional, para clonar o repositório)

## 📦 Instalação

1. Clone ou baixe o projeto:

```bash
git clone <seu-repositorio>
cd whatsapp-bot-lmstudio
```

2. Instale as dependências:

```bash
npm install @whiskeysockets/baileys
npm install qrcode-terminal
npm install pino
npm install @hapi/boom
npm install axios
```

Ou instale tudo de uma vez:

```bash
npm install @whiskeysockets/baileys qrcode-terminal pino @hapi/boom axios
```

## ⚙️ Configuração

### 1. Configure os números autorizados

Edite o array `numerosAutorizados` no código:

```javascript
const numerosAutorizados = [
    '55169920000'    // Seu número

]
```

**Formato**: Use o código do país + DDD + número (sem espaços ou caracteres especiais)

### 2. Configure o LMStudio

- Inicie o **LMStudio**
- Certifique-se de que está rodando em: `http://127.0.0.1:1234`
- Carregue um modelo de linguagem (recomendado: Llama 2, Mistral, ou similar)

### 3. Adicione arquivos à base de conhecimento

Crie uma pasta `knowledge` na raiz do projeto e adicione seus arquivos:

```
projeto/
├── bot.js
├── knowledge/
│   ├── produtos.txt
│   ├── faq.txt
│   └── dados.json
└── package.json
```

Formatos suportados: `.txt` e `.json`

## 🚀 Uso

1. Inicie o bot:

```bash
node bot.js
```

2. Escaneie o **QR Code** que aparecerá no terminal com seu WhatsApp

3. Aguarde a mensagem: `Conectado` e `LMStudio online e pronto para uso!`

4. Envie mensagens de um dos números autorizados

## 📱 Comandos Disponíveis

### `/help`
Exibe o menu de ajuda com informações sobre o bot e comandos disponíveis.

**Exemplo**:
```
/help
```


## 📁 Estrutura do Projeto

```
whatsapp-bot-lmstudio/
├── bot.js                      # Arquivo principal do bot
├── auth_info_baileys/          # Dados de autenticação (gerado automaticamente)
├── knowledge/                  # Base de conhecimento
│   ├── exemplo1.txt
│   └── exemplo2.json
├── package.json
└── README.md
```

## 🎨 Personalização

### Ajustar parâmetros da IA

No código, localize a seção de requisição ao LMStudio:

```javascript
const response = await axios.post(`${lmstudioUrl}/v1/chat/completions`,{
    model: 'local-model',
    messages: messagesForAi,
    temperature: 0.3,      // Criatividade (0.0 - 2.0)
    max_tokens: 300        // Tamanho máximo da resposta
}, {timeout:30000});
```

- **temperature**: Controla a criatividade (0.3 = mais focado, 1.0 = mais criativo)
- **max_tokens**: Limite de tokens na resposta (ajuste conforme necessário)

### Modificar o tamanho do histórico

```javascript
if (history.length > 20) history.splice(0,4);  // Mantém últimas 10 interações
```

Ajuste `20` para controlar quantas mensagens manter no contexto.


## 🔍 Solução de Problemas

### Bot não conecta ao WhatsApp

- Verifique sua conexão com a internet
- Delete a pasta `auth_info_baileys` e escaneie o QR Code novamente
- Certifique-se de que o WhatsApp está aberto no celular

### Erro "LMStudio off!!!"

- Verifique se o LMStudio está em execução
- Confirme que está rodando na porta padrão (1234)
- Carregue um modelo antes de usar o bot

### Mensagens não são respondidas

- Confirme que o número está na lista de `numerosAutorizados`
- Verifique se o formato do número está correto (código país + DDD + número)
- Observe os logs no console para identificar erros

### Respostas muito lentas

- Reduza o `max_tokens` na configuração
- Use um modelo mais leve no LMStudio
- Aumente o timeout se necessário

### Base de conhecimento não carrega

- Verifique se a pasta `knowledge` existe na raiz do projeto
- Confirme que os arquivos estão no formato `.txt` ou `.json`
- Verifique os logs para mensagens sobre carregamento

## 📝 Notas Importantes

- ⚠️ **Segurança**: Mantenha a lista de números autorizados atualizada
- 💾 **Histórico**: O histórico é armazenado em memória e perdido ao reiniciar
- 🔄 **Reconexão**: O bot reconecta automaticamente em caso de queda
- 📊 **Logs**: Monitore o console para debugging e status do sistema

## 🤝 Contribuindo

Sinta-se livre para:
- Reportar bugs
- Sugerir novas funcionalidades
- Enviar pull requests
- Melhorar a documentação

## 📄 Licença

Este projeto é de código aberto. Use e modifique conforme necessário.

## 📧 Suporte

Para dúvidas e suporte:
- Abra uma issue no repositório
- Consulte a documentação do [Baileys](https://github.com/WhiskeySockets/Baileys)
- Visite a documentação do [LMStudio](https://lmstudio.ai/)

---
