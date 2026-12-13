# Tem News 4.1

Portal pessoal de Economia, Futebol, Política e IA e Tecnologia. A pasta **docs** é o site pronto. A pasta **scripts** reúne a coleta de notícias, a criação das miniaturas e a exportação da prévia.

## Ver o resultado

- Para uma prévia sem instalação, abra **TemNews.html** na pasta principal. É uma edição salva de 13 de dezembro de 2026. As matérias completas abrem no site de cada fonte e exigem internet.
- Para testar o portal com atualização e cache, use Node.js 22 e rode `npm run site` nesta pasta. Acesse [localhost na porta 8790](http://localhost:8790/). O servidor local usa compressão gzip e dá suporte à revalidação do cache.
- Para publicar, use **docs/**. O arquivo `docs/index.html` busca dados por HTTP. Abrir esse arquivo diretamente pelo gerenciador de arquivos pode bloquear o carregamento do JSON.

## Atualizar um site existente

1. Guarde uma cópia do repositório que está no ar, em especial de `docs/data`, `fontes.json`, `config` e `docs/assets/js/config.js`.
2. Aplique os arquivos do projeto na raiz do repositório, mantendo inclusive `.github/workflows/atualizar.yml` e `docs/.nojekyll`. Se o site já tem notícias e jogos mais recentes, preserve o conteúdo de `docs/data` que está no ar. A edição fornecida aqui permite abrir o projeto antes da primeira coleta. O arquivo `TemNews.html` é só para consulta local e pode ser deixado fora do repositório.
3. Preserve as personalizações de `SYNC` se usar o Supabase. Os favoritos, o histórico, o tamanho da letra e a visualização continuam usando as chaves do projeto original. Os dados locais ficam vinculados ao navegador e à origem do site.
4. No GitHub Pages, mantenha a publicação da pasta `/docs` da sua branch principal. Em **Actions**, rode **Atualizar notícias** manualmente e verifique o registro. A coleta é programada nos minutos 7 e 37 de cada hora e pode sofrer atrasos. O fluxo exige permissão de escrita de conteúdo no repositório. A cópia `workflow-atualizar.yml` serve para recriar o fluxo se a pasta oculta não for enviada.
5. Verifique o endereço publicado e o horário da edição no rodapé. Commits feitos com `GITHUB_TOKEN` podem não disparar uma nova publicação do Pages por branch. Se o JSON do repositório mudar e o do site continuar antigo, confira a execução do deploy e a configuração do Pages.

## Dados automáticos

| Recurso | Configuração |
| --- | --- |
| Notícias | `fontes.json` define URLs, filtros e fontes ativas. `config/categorias.json` e `config/assuntos.json` controlam as editorias e os temas. O coletor mantém até 400 conteúdos. |
| Resumos por IA | Opcional. Use o secret `GEMINI_API_KEY` no GitHub Actions. A leitura normal usa o trecho enviado pela fonte. |
| Agenda de jogos | Opcional. Use o secret `API_FOOTBALL_KEY` e ajuste `config/campeonatos.json`. A agenda usa a data de São Paulo. Os placares refletem a última coleta e podem ter atraso. Sem agenda, a aba oferece as últimas de futebol. |
| Favoritos e histórico | Locais por padrão. O adaptador Supabase original continua disponível e desligado. O SQL de exemplo admite acesso amplo. Revise autenticação e políticas de acesso antes de usá-lo com dados privados. Nunca use uma chave de serviço no navegador. |
| Clima | A previsão de Lavras usa Open-Meteo. O site continua funcionando se o serviço não estiver acessível. |

As chaves de IA e futebol ficam nos secrets do repositório, fora da pasta pública. A capa consulta a edição publicada a cada cinco minutos enquanto está aberta. O botão de atualizar faz essa mesma consulta na hora. Para iniciar uma nova coleta, use o fluxo no GitHub ou o comando de atualização.

## Operação local

| Comando | Efeito |
| --- | --- |
| `npm ci --ignore-scripts` | Instala o Sharp usado apenas para otimizar as imagens. |
| `npm run atualizar` | Consulta as fontes e atualiza os dados em `docs/data`. |
| `npm run miniaturas` | Cria WebP para as fotos prioritárias e remove miniaturas de matérias que saíram do feed. Essa etapa é opcional e já está no fluxo. |
| `node scripts/exportar.mjs TemNews.html` | Gera outra edição independente com o JSON, a fonte local, a marca e as miniaturas disponíveis. A versão exportada não usa Supabase. |
| `npm test` | Testa o motor de notícias e a normalização dos placares com respostas simuladas. |

Para repetir os testes de interface, use Python com Playwright e Chromium. Gere os dados fictícios em uma pasta separada e abra o servidor dessa pasta.

```sh
node test/gerar-demo.mjs ../temnews-teste
node test/servidor.mjs ../temnews-teste 8790
```

Em outro terminal, execute `python3 test/e2e.py http://localhost:8790`. A demonstração contém partidas e resumos simulados. Não publique essa pasta como edição real.

## Navegação e acessibilidade

Use **Ctrl K** ou **⌘ K** para buscar, as setas para percorrer resultados e **Enter** para abrir uma notícia. **Esc** fecha a janela ativa. No modo leitura, as setas laterais mudam de matéria e os controles A− e A+ ajustam o texto. No celular, deslize a manchete para trocar de notícia e arraste a barra superior do painel para baixo para fechar. O modo de movimento reduzido do sistema desativa animações e transições.

A primeira visita online registra o aplicativo em navegadores compatíveis, usando HTTPS ou localhost. Quando a rede falha, o portal tenta abrir a última edição guardada e indica que ela está em cache. Os links dos veículos continuam externos.

## Créditos

A marca está em `docs/icons/simbolo.svg`. A fonte Onest está incluída sob a [licença SIL OFL](docs/assets/fonts/OFL.txt). A foto de arquivo do [Congresso Nacional](https://commons.wikimedia.org/wiki/File:Tiago_Lubiana_-_Congresso_Nacional.jpg), de Tiago Lubiana, foi redimensionada e convertida para WebP sob [CC BY-SA 4.0](https://creativecommons.org/licenses/by-sa/4.0/). As demais fotos, títulos e trechos são dos veículos indicados em cada matéria. Verifique as condições das fontes antes de republicar conteúdo fora do uso pessoal.


## Peso da capa

Comparação local feita no Chromium com os mesmos 234 itens, em 13 de dezembro de 2026. O site agrupou as matérias semelhantes em 231 entradas. Responderam 29 das 37 fontes cadastradas.

| Tela | Capa original | Nova capa | Redução |
| --- | ---: | ---: | ---: |
| Computador, 1440 × 900 | 4.417.401 bytes | 559.134 bytes | 87,34% |
| Celular, 390 × 844 | 4.288.485 bytes | 495.914 bytes | 88,44% |

Foram somados os tamanhos dos arquivos únicos carregados na abertura, sem rolagem, com cache frio e sem o service worker. Os tamanhos incluem imagens, fontes, dados e código antes da compressão HTTP. A medição exclui a consulta de clima. Os arquivos remotos da versão anterior foram obtidos das URLs originais e reproduzidos localmente. O resultado varia conforme as notícias e as fotos do dia. O ZIP e o HTML independente incluem recursos adicionais para uso local e têm tamanhos diferentes.

