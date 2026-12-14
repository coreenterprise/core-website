# Capturas de tela (opcional)

A seção **Interface** do site usa ilustrações em CSS por enquanto, porque o repositório
oficial do CORE ainda não publica capturas de tela.

Para usar capturas reais, basta colocar os arquivos abaixo nesta pasta, com estes nomes
exatos. O site detecta as imagens automaticamente e substitui as ilustrações, sem
precisar editar o `index.html`:

| Arquivo | Tela |
| --- | --- |
| `interface-dashboard.png` | Dashboard |
| `interface-otimizacoes.png` | Otimizações |
| `interface-recuperacao.png` | Central de Recuperação |

Recomendações:

- Formato PNG (ou JPG/WebP, alterando a extensão no `index.html`).
- Proporção próxima de **4:3** ou 16:9; o enquadramento usa `object-fit: cover`.
- Nomes em minúsculas, sem acentos e sem espaços.
- As imagens são carregadas com `loading="lazy"`, então não afetam o primeiro acesso.

Se um arquivo não existir, a ilustração correspondente continua aparecendo normalmente.
