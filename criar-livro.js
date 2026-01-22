const fs = require('fs');
const path = require('path');
const { PDFDocument, rgb, StandardFonts } = require('pdf-lib');

async function criarLivroColorir() {
    try {
        // Criar novo documento PDF
        const pdfDoc = await PDFDocument.create();
        
        // Lista de arquivos na ordem
        const arquivos = ['Capa.png'];
        for (let i = 1; i <= 30; i++) {
            arquivos.push(`Pag${i.toString().padStart(2, '0')}.png`);
        }
        arquivos.push('Contracapa.png');
        
        console.log('Processando imagens...');
        
        // Carregar fonte para numeração
        const fonte = await pdfDoc.embedFont(StandardFonts.HelveticaBold);
        let numeroPagina = 1;
        
        for (const arquivo of arquivos) {
            const caminhoImagem = path.join(__dirname, arquivo);
            
            if (fs.existsSync(caminhoImagem)) {
                // Ler imagem
                const imagemBytes = fs.readFileSync(caminhoImagem);
                
                // Incorporar imagem no PDF com compressão
                const imagem = await pdfDoc.embedPng(imagemBytes);
                
                // Criar nova página em paisagem
                const pagina = pdfDoc.addPage([842, 595]); // A4 paisagem
                const { width, height } = pagina.getSize();
                
                // Adicionar fundo azul para capa e contracapa
                if (arquivo === 'Capa.png' || arquivo === 'Contracapa.png') {
                    pagina.drawRectangle({
                        x: 0,
                        y: 0,
                        width: width,
                        height: height,
                        color: rgb(0.8, 0.9, 1), // Azul claro
                    });
                }
                
                // Calcular dimensões para ocupar toda a página mantendo proporção
                const scaleX = width / imagem.width;
                const scaleY = height / imagem.height;
                const scale = Math.min(scaleX, scaleY) * 0.95; // 95% da página
                
                const imgWidth = imagem.width * scale;
                const imgHeight = imagem.height * scale;
                
                // Centralizar imagem
                const x = (width - imgWidth) / 2;
                const y = (height - imgHeight) / 2;
                
                // Desenhar imagem na página
                pagina.drawImage(imagem, {
                    x: x,
                    y: y,
                    width: imgWidth,
                    height: imgHeight,
                });
                
                // Adicionar número da página (apenas nas páginas internas)
                if (arquivo !== 'Capa.png' && arquivo !== 'Contracapa.png') {
                    pagina.drawText(numeroPagina.toString(), {
                        x: width - 50, // 50px da borda direita
                        y: 20, // 20px da borda inferior
                        size: 14,
                        font: fonte,
                        color: rgb(0, 0, 0), // Preto
                    });
                    numeroPagina++;
                }
                
                console.log(`✓ ${arquivo} adicionado`);
            } else {
                console.log(`✗ ${arquivo} não encontrado`);
            }
        }
        
        // Salvar PDF
        const pdfBytes = await pdfDoc.save();
        const arquivoPdf = path.join(__dirname, 'Livro_Colorir_QAGoods.pdf');
        fs.writeFileSync(arquivoPdf, pdfBytes);
        
        console.log(`\n🎉 Livro criado com sucesso: ${arquivoPdf}`);
        console.log(`📄 Total de páginas: ${pdfDoc.getPageCount()}`);
        
    } catch (error) {
        console.error('Erro ao criar livro:', error.message);
    }
}

criarLivroColorir();