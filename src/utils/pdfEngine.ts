import { PDFDocument, rgb, StandardFonts, PDFPage, PDFFont } from 'pdf-lib';
import { DetectedField } from '../types';

/**
 * Draws the Termo de Responsabilidade template onto a PDF page.
 */
function drawResponsabilidadeDocumentTemplate(
  page: PDFPage,
  font: PDFFont,
  fontBold: PDFFont,
  pageWidth: number,
  pageHeight: number
) {
  const toPtX = (percent: number) => (percent / 100) * pageWidth;
  const toPtY = (percent: number) => pageHeight - (percent / 100) * pageHeight;

  // Header Title
  const title = 'TERMO DE RESPONSABILIDADE';
  const titleWidth = fontBold.widthOfTextAtSize(title, 14);
  page.drawText(title, {
    x: (pageWidth - titleWidth) / 2,
    y: toPtY(5),
    size: 14,
    font: fontBold,
    color: rgb(0.06, 0.09, 0.16),
  });

  page.drawLine({
    start: { x: toPtX(4.5), y: toPtY(6.5) },
    end: { x: toPtX(95.5), y: toPtY(6.5) },
    thickness: 1.5,
    color: rgb(0, 0, 0),
  });

  // Paragraph 1 Text Labels & Lines
  const textY1 = toPtY(14.2);
  page.drawText('Eu,', { x: toPtX(4.5), y: textY1, size: 9, font });
  page.drawLine({ start: { x: toPtX(7.2), y: textY1 - 2 }, end: { x: toPtX(69.7), y: textY1 - 2 }, thickness: 0.5 });

  const textY2 = toPtY(15.6);
  page.drawText(', inscrito no CPF sob o n°', { x: toPtX(4.5), y: textY2, size: 8.5, font });
  page.drawLine({ start: { x: toPtX(22.5), y: textY2 - 2 }, end: { x: toPtX(36.0), y: textY2 - 2 }, thickness: 0.5 });
  page.drawText(', RG. N°', { x: toPtX(36.5), y: textY2, size: 8.5, font });
  page.drawLine({ start: { x: toPtX(40.5), y: textY2 - 2 }, end: { x: toPtX(58.0), y: textY2 - 2 }, thickness: 0.5 });
  page.drawText(', e CNH N°', { x: toPtX(58.5), y: textY2, size: 8.5, font });
  page.drawLine({ start: { x: toPtX(65.5), y: textY2 - 2 }, end: { x: toPtX(79.0), y: textY2 - 2 }, thickness: 0.5 });

  const textY3 = toPtY(17.1);
  page.drawText('residente e domiciliado na', { x: toPtX(4.5), y: textY3, size: 8.5, font });
  page.drawLine({ start: { x: toPtX(26.5), y: textY3 - 2 }, end: { x: toPtX(92.5), y: textY3 - 2 }, thickness: 0.5 });

  const textY4 = toPtY(18.6);
  page.drawText('CEP', { x: toPtX(4.5), y: textY4, size: 8.5, font });
  page.drawLine({ start: { x: toPtX(9.5), y: textY4 - 2 }, end: { x: toPtX(24.0), y: textY4 - 2 }, thickness: 0.5 });
  page.drawText(', Bairro', { x: toPtX(24.5), y: textY4, size: 8.5, font });
  page.drawLine({ start: { x: toPtX(30.5), y: textY4 - 2 }, end: { x: toPtX(53.0), y: textY4 - 2 }, thickness: 0.5 });
  page.drawText(', Município de', { x: toPtX(53.5), y: textY4, size: 8.5, font });
  page.drawLine({ start: { x: toPtX(65.0), y: textY4 - 2 }, end: { x: toPtX(83.5), y: textY4 - 2 }, thickness: 0.5 });

  const textY5 = toPtY(20.1);
  page.drawText(', Estado de', { x: toPtX(4.5), y: textY5, size: 8.5, font });
  page.drawLine({ start: { x: toPtX(9.5), y: textY5 - 2 }, end: { x: toPtX(22.0), y: textY5 - 2 }, thickness: 0.5 });
  page.drawText(', Telefone n° (', { x: toPtX(22.5), y: textY5, size: 8.5, font });
  page.drawLine({ start: { x: toPtX(34.5), y: textY5 - 2 }, end: { x: toPtX(53.0), y: textY5 - 2 }, thickness: 0.5 });
  page.drawText('), DECLARO, PARA TODOS OS FINS DE DIREITO, QUE VENDI, NESTA DATA, O VEÍCULO', { x: toPtX(53.5), y: textY5, size: 7.5, font: fontBold });

  const textY6 = toPtY(21.6);
  page.drawText('ABAIXO DESCRITO, DE MINHA PROPRIEDADE, LIVRE E DESEMBARAÇADO DE QUALQUER ÔNUS, a', { x: toPtX(4.5), y: textY6, size: 7.5, font: fontBold });
  page.drawLine({ start: { x: toPtX(57.0), y: textY6 - 2 }, end: { x: toPtX(92.0), y: textY6 - 2 }, thickness: 0.5 });

  const textY7 = toPtY(23.1);
  page.drawText(', inscrita no CNPJ sob o n°', { x: toPtX(4.5), y: textY7, size: 8.5, font });
  page.drawLine({ start: { x: toPtX(20.5), y: textY7 - 2 }, end: { x: toPtX(92.5), y: textY7 - 2 }, thickness: 0.5 });

  // Section Header 2: Car Specs
  const sec2 = 'CARACTERÍSTICAS DO VEÍCULO / PROPRIETÁRIO';
  const sec2W = fontBold.widthOfTextAtSize(sec2, 11);
  page.drawText(sec2, { x: (pageWidth - sec2W) / 2, y: toPtY(26.2), size: 11, font: fontBold });
  page.drawLine({ start: { x: toPtX(4.5), y: toPtY(27.0) }, end: { x: toPtX(95.5), y: toPtY(27.0) }, thickness: 1 });

  // Car specs lines
  const specY1 = toPtY(28.1);
  page.drawText('Marca:', { x: toPtX(4.5), y: specY1, size: 8.5, font: fontBold });
  page.drawLine({ start: { x: toPtX(10.0), y: specY1 - 2 }, end: { x: toPtX(30.0), y: specY1 - 2 }, thickness: 0.5 });
  page.drawText('Modelo:', { x: toPtX(33.0), y: specY1, size: 8.5, font: fontBold });
  page.drawLine({ start: { x: toPtX(41.0), y: specY1 - 2 }, end: { x: toPtX(61.0), y: specY1 - 2 }, thickness: 0.5 });
  page.drawText('Ano/Mod:', { x: toPtX(63.0), y: specY1, size: 8.5, font: fontBold });
  page.drawLine({ start: { x: toPtX(73.0), y: specY1 - 2 }, end: { x: toPtX(83.0), y: specY1 - 2 }, thickness: 0.5 });
  page.drawText('Cor:', { x: toPtX(84.5), y: specY1, size: 8.5, font: fontBold });
  page.drawLine({ start: { x: toPtX(88.0), y: specY1 - 2 }, end: { x: toPtX(95.0), y: specY1 - 2 }, thickness: 0.5 });

  const specY2 = toPtY(29.6);
  page.drawText('Placa:', { x: toPtX(4.5), y: specY2, size: 8.5, font: fontBold });
  page.drawLine({ start: { x: toPtX(21.0), y: specY2 - 2 }, end: { x: toPtX(39.0), y: specY2 - 2 }, thickness: 0.5 });
  page.drawText('Chassi:', { x: toPtX(40.0), y: specY2, size: 8.5, font: fontBold });
  page.drawLine({ start: { x: toPtX(46.0), y: specY2 - 2 }, end: { x: toPtX(92.0), y: specY2 - 2 }, thickness: 0.5 });

  const specY3 = toPtY(31.1);
  page.drawText('Proprietário:', { x: toPtX(4.5), y: specY3, size: 8.5, font: fontBold });
  page.drawLine({ start: { x: toPtX(14.0), y: specY3 - 2 }, end: { x: toPtX(79.0), y: specY3 - 2 }, thickness: 0.5 });
  page.drawText('CPF:', { x: toPtX(79.5), y: specY3, size: 8.5, font: fontBold });
  page.drawLine({ start: { x: toPtX(82.0), y: specY3 - 2 }, end: { x: toPtX(94.0), y: specY3 - 2 }, thickness: 0.5 });

  const specY4 = toPtY(32.6);
  page.drawText('RG/UF:', { x: toPtX(4.5), y: specY4, size: 8.5, font: fontBold });
  page.drawLine({ start: { x: toPtX(35.5), y: specY4 - 2 }, end: { x: toPtX(57.5), y: specY4 - 2 }, thickness: 0.5 });

  // Declaration legal clauses
  let clauseY = toPtY(36.0);
  page.drawText('Declaro, ainda, que:', { x: toPtX(4.5), y: clauseY, size: 8, font: fontBold });
  clauseY -= 13;
  page.drawText('- estou ciente de minha responsabilidade quanto ao veículo ora transacionado, nas esferas civil, administrativa e criminal, por qualquer evento ocorrido até a presente data;', { x: toPtX(4.5), y: clauseY, size: 7, font });
  clauseY -= 11;
  page.drawText('- me obrigo a fornecer, neste ato e a qualquer momento que se fizer necessário, toda e qualquer documentação para viabilizar a transferência do veículo;', { x: toPtX(4.5), y: clauseY, size: 7, font });
  clauseY -= 11;
  page.drawText('- me responsabilizo por todas as infrações, penalidades, multas, taxas, IPVA, tributos e outros débitos incidentes sobre o veículo até a presente data;', { x: toPtX(4.5), y: clauseY, size: 7, font });
  clauseY -= 11;
  page.drawText('- me comprometo a pagar os valores relativos aos débitos incidentes sobre o veículo relativos a período anterior a esta data, informando, para tanto, endereço, telefone e e-mail abaixo.', { x: toPtX(4.5), y: clauseY, size: 7, font });

  // Date and signature block
  const dateY = toPtY(60.5);
  page.drawText('Por ser verdade, firmo o presente.', { x: toPtX(4.5), y: dateY, size: 8.5, font: fontBold });

  const dateLineY = toPtY(62.3);
  page.drawText('Campinas, ', { x: toPtX(4.5), y: dateLineY, size: 8.5, font });
  page.drawLine({ start: { x: toPtX(15.0), y: dateLineY - 2 }, end: { x: toPtX(21.0), y: dateLineY - 2 }, thickness: 0.5 });
  page.drawText(' de ', { x: toPtX(21.5), y: dateLineY, size: 8.5, font });
  page.drawLine({ start: { x: toPtX(25.0), y: dateLineY - 2 }, end: { x: toPtX(40.0), y: dateLineY - 2 }, thickness: 0.5 });
  page.drawText(' de 20', { x: toPtX(40.5), y: dateLineY, size: 8.5, font });
  page.drawLine({ start: { x: toPtX(46.0), y: dateLineY - 2 }, end: { x: toPtX(52.0), y: dateLineY - 2 }, thickness: 0.5 });
  page.drawText('.', { x: toPtX(52.5), y: dateLineY, size: 8.5, font });

  // Signature line
  const sigY = toPtY(68.0);
  page.drawLine({ start: { x: toPtX(25.0), y: sigY }, end: { x: toPtX(75.0), y: sigY }, thickness: 0.8 });
  const sigText = 'Proprietário (RECONHECER POR AUTENTICIDADE)';
  const sigW = font.widthOfTextAtSize(sigText, 8);
  page.drawText(sigText, { x: (pageWidth - sigW) / 2, y: sigY - 12, size: 8, font });

  // Bottom Box
  const boxTopY = toPtY(73.5);
  const boxBottomY = toPtY(96.0);
  page.drawRectangle({
    x: toPtX(4.5),
    y: boxBottomY,
    width: toPtX(91.0),
    height: boxTopY - boxBottomY,
    borderColor: rgb(0, 0, 0),
    borderWidth: 1,
  });

  page.drawText('DADOS PARA EVENTUAIS COMUNICAÇÕES E COBRANÇAS RELATIVAS AO VEÍCULO AQUI DESCRITO', {
    x: toPtX(6.0),
    y: boxTopY - 14,
    size: 7.5,
    font: fontBold,
  });

  const bY1 = toPtY(76.2);
  page.drawText('Endereço residencial:', { x: toPtX(6.0), y: bY1, size: 8, font: fontBold });
  page.drawLine({ start: { x: toPtX(28.5), y: bY1 - 2 }, end: { x: toPtX(85.5), y: bY1 - 2 }, thickness: 0.5 });

  const bY2 = toPtY(78.8);
  page.drawText('Endereço comercial:', { x: toPtX(6.0), y: bY2, size: 8, font: fontBold });
  page.drawLine({ start: { x: toPtX(28.5), y: bY2 - 2 }, end: { x: toPtX(85.5), y: bY2 - 2 }, thickness: 0.5 });

  const bY3 = toPtY(81.3);
  page.drawText('Telefone com DDD:', { x: toPtX(6.0), y: bY3, size: 8, font: fontBold });
  page.drawLine({ start: { x: toPtX(28.5), y: bY3 - 2 }, end: { x: toPtX(60.5), y: bY3 - 2 }, thickness: 0.5 });
  page.drawText('WhatsApp:', { x: toPtX(62.0), y: bY3, size: 8, font: fontBold });
  page.drawLine({ start: { x: toPtX(71.0), y: bY3 - 2 }, end: { x: toPtX(85.5), y: bY3 - 2 }, thickness: 0.5 });

  const bY4 = toPtY(83.9);
  page.drawText('e-mails:', { x: toPtX(6.0), y: bY4, size: 8, font: fontBold });
  page.drawLine({ start: { x: toPtX(16.0), y: bY4 - 2 }, end: { x: toPtX(85.5), y: bY4 - 2 }, thickness: 0.5 });

  const bY5 = toPtY(86.4);
  page.drawText('Principal condutor:', { x: toPtX(6.0), y: bY5, size: 8, font: fontBold });
  page.drawLine({ start: { x: toPtX(25.0), y: bY5 - 2 }, end: { x: toPtX(85.5), y: bY5 - 2 }, thickness: 0.5 });

  const bY6 = toPtY(88.8);
  page.drawText('CNH do principal condutor:', { x: toPtX(6.0), y: bY6, size: 8, font: fontBold });
  page.drawLine({ start: { x: toPtX(32.0), y: bY6 - 2 }, end: { x: toPtX(60.0), y: bY6 - 2 }, thickness: 0.5 });
  page.drawText('CPF:', { x: toPtX(61.0), y: bY6, size: 8, font: fontBold });
  page.drawLine({ start: { x: toPtX(64.0), y: bY6 - 2 }, end: { x: toPtX(85.5), y: bY6 - 2 }, thickness: 0.5 });

  const subSigY = toPtY(94.0);
  page.drawLine({ start: { x: toPtX(20.0), y: subSigY }, end: { x: toPtX(80.0), y: subSigY }, thickness: 0.8 });
  const subSigText = 'Nome e assinatura do declarante';
  const subSigW = fontBold.widthOfTextAtSize(subSigText, 8);
  page.drawText(subSigText, { x: (pageWidth - subSigW) / 2, y: subSigY - 12, size: 8, font: fontBold });
}

/**
 * Draws the GWM Declaração de Venda de Veículo Seminovo template onto a PDF page.
 */
function drawGwmDocumentTemplate(
  page: PDFPage,
  font: PDFFont,
  fontBold: PDFFont,
  pageWidth: number,
  pageHeight: number
) {
  const toPtX = (percent: number) => (percent / 100) * pageWidth;
  const toPtY = (percent: number) => pageHeight - (percent / 100) * pageHeight;

  // Header Blue Bar at top
  page.drawRectangle({
    x: 0,
    y: pageHeight - 12,
    width: pageWidth * 0.55,
    height: 12,
    color: rgb(0.05, 0.35, 0.95),
  });

  // GWM Logo Text
  page.drawText('GWM', {
    x: toPtX(21.0),
    y: toPtY(10.0),
    size: 22,
    font: fontBold,
    color: rgb(0, 0, 0),
  });

  // Title: Termo de Compra do veículo usado
  const title = 'Termo de Compra do veículo usado';
  page.drawText(title, {
    x: toPtX(33.0),
    y: toPtY(13.5),
    size: 11,
    font: fontBold,
    color: rgb(0, 0, 0),
  });

  // Line: Pedido RTO - _____
  const rtoY = toPtY(17.5);
  page.drawText('Pedido RTO -', { x: toPtX(11.0), y: rtoY, size: 9, font: fontBold });
  page.drawLine({ start: { x: toPtX(22.5), y: rtoY - 2 }, end: { x: toPtX(57.5), y: rtoY - 2 }, thickness: 0.5 });

  // Line: Eu (cliente), ________, CPF _______
  const cliY = toPtY(21.1);
  page.drawText('Eu (cliente),', { x: toPtX(11.0), y: cliY, size: 9, font });
  page.drawLine({ start: { x: toPtX(22.0), y: cliY - 2 }, end: { x: toPtX(70.0), y: cliY - 2 }, thickness: 0.5 });
  page.drawText(', CPF', { x: toPtX(70.5), y: cliY, size: 9, font });
  page.drawLine({ start: { x: toPtX(74.0), y: cliY - 2 }, end: { x: toPtX(92.0), y: cliY - 2 }, thickness: 0.5 });

  // Line: ____, declaro para os devidos fins que obtive o benefício:
  const benY = toPtY(25.0);
  page.drawLine({ start: { x: toPtX(11.0), y: benY - 2 }, end: { x: toPtX(36.0), y: benY - 2 }, thickness: 0.5 });
  page.drawText(', declaro para os devidos fins que obtive o benefício:', { x: toPtX(36.5), y: benY, size: 9, font });

  // Subheading: Declaração de Venda de Veículo Seminovo
  const subH = 'Declaração de Venda de Veículo Seminovo';
  page.drawText(subH, { x: toPtX(11.0), y: toPtY(29.0), size: 12, font: fontBold });

  // Paragraph: Declaro para os devidos fins que vendi meu veículo seminovo...
  const p1Y = toPtY(35.0);
  page.drawText('Declaro para os devidos fins que vendi meu veículo seminovo, abaixo descrito, no valor de', {
    x: toPtX(11.0),
    y: p1Y,
    size: 8.5,
    font,
  });

  // Line: R$ _________________ (valor por extenso) para a
  const vY = toPtY(39.1);
  page.drawText('R$', { x: toPtX(11.0), y: vY, size: 8.5, font: fontBold });
  page.drawLine({ start: { x: toPtX(14.5), y: vY - 2 }, end: { x: toPtX(56.0), y: vY - 2 }, thickness: 0.5 });
  page.drawText('(valor por extenso) para a', { x: toPtX(56.5), y: vY, size: 8.5, font });

  // Line: concessionária ___________________.
  const concY = toPtY(42.5);
  page.drawText('concessionária', { x: toPtX(11.0), y: concY, size: 8.5, font });
  page.drawLine({ start: { x: toPtX(24.5), y: concY - 2 }, end: { x: toPtX(56.0), y: concY - 2 }, thickness: 0.5 });
  page.drawText('.', { x: toPtX(56.5), y: concY, size: 8.5, font });

  // Specs: Marca _____ Modelo _____ Versão _____
  const mY = toPtY(47.5);
  page.drawText('Marca', { x: toPtX(11.0), y: mY, size: 8.5, font: fontBold });
  page.drawLine({ start: { x: toPtX(17.0), y: mY - 2 }, end: { x: toPtX(28.0), y: mY - 2 }, thickness: 0.5 });
  page.drawText('Modelo', { x: toPtX(31.5), y: mY, size: 8.5, font: fontBold });
  page.drawLine({ start: { x: toPtX(38.0), y: mY - 2 }, end: { x: toPtX(49.0), y: mY - 2 }, thickness: 0.5 });
  page.drawText('Versão', { x: toPtX(52.5), y: mY, size: 8.5, font: fontBold });
  page.drawLine({ start: { x: toPtX(58.0), y: mY - 2 }, end: { x: toPtX(69.0), y: mY - 2 }, thickness: 0.5 });

  // Specs: Ano Fabricação/Modelo ____ / ____ Placa _________
  const aY = toPtY(54.5);
  page.drawText('Ano Fabricação/Modelo', { x: toPtX(11.0), y: aY, size: 8.5, font: fontBold });
  page.drawLine({ start: { x: toPtX(30.5), y: aY - 2 }, end: { x: toPtX(36.5), y: aY - 2 }, thickness: 0.5 });
  page.drawText('/', { x: toPtX(37.0), y: aY, size: 8.5, font: fontBold });
  page.drawLine({ start: { x: toPtX(38.5), y: aY - 2 }, end: { x: toPtX(44.5), y: aY - 2 }, thickness: 0.5 });
  page.drawText('Placa', { x: toPtX(47.0), y: aY, size: 8.5, font: fontBold });
  page.drawLine({ start: { x: toPtX(51.5), y: aY - 2 }, end: { x: toPtX(70.5), y: aY - 2 }, thickness: 0.5 });

  // Text: O veículo seminovo está sendo vendido como parte do pagamento na aquisição do veículo
  const gwmY1 = toPtY(61.5);
  page.drawText('O veículo seminovo está sendo vendido como parte do pagamento na aquisição do veículo', {
    x: toPtX(11.0),
    y: gwmY1,
    size: 8.5,
    font,
  });

  // Text: novo, de marca GWM, modelo _________.
  const gwmY2 = toPtY(63.5);
  page.drawText('novo, de marca GWM, modelo', { x: toPtX(11.0), y: gwmY2, size: 8.5, font });
  page.drawLine({ start: { x: toPtX(37.0), y: gwmY2 - 2 }, end: { x: toPtX(48.0), y: gwmY2 - 2 }, thickness: 0.5 });
  page.drawText('.', { x: toPtX(48.5), y: gwmY2, size: 8.5, font });

  // Data: ____ / ____ / ____ .
  const dtY = toPtY(70.2);
  page.drawText('Data:', { x: toPtX(11.0), y: dtY, size: 8.5, font: fontBold });
  page.drawLine({ start: { x: toPtX(16.5), y: dtY - 2 }, end: { x: toPtX(22.5), y: dtY - 2 }, thickness: 0.5 });
  page.drawText('/', { x: toPtX(23.0), y: dtY, size: 8.5, font });
  page.drawLine({ start: { x: toPtX(24.5), y: dtY - 2 }, end: { x: toPtX(34.5), y: dtY - 2 }, thickness: 0.5 });
  page.drawText('/', { x: toPtX(35.0), y: dtY, size: 8.5, font });
  page.drawLine({ start: { x: toPtX(36.5), y: dtY - 2 }, end: { x: toPtX(44.5), y: dtY - 2 }, thickness: 0.5 });
  page.drawText('.', { x: toPtX(45.0), y: dtY, size: 8.5, font });

  // Signatures
  const sigY = toPtY(82.0);
  page.drawText('(Cliente Assinatura)', { x: toPtX(11.0), y: sigY, size: 9, font: fontBold });
  page.drawLine({ start: { x: toPtX(28.0), y: sigY + 2 }, end: { x: toPtX(45.0), y: sigY + 2 }, thickness: 0.5 });

  page.drawText('(Concess. Assinatura)', { x: toPtX(52.5), y: sigY, size: 9, font: fontBold });
  page.drawLine({ start: { x: toPtX(71.0), y: sigY + 2 }, end: { x: toPtX(91.0), y: sigY + 2 }, thickness: 0.5 });

  const labelY1 = toPtY(83.8);
  page.drawText('Nome:', { x: toPtX(11.0), y: labelY1, size: 8.5, font });
  page.drawText('Nome:', { x: toPtX(52.5), y: labelY1, size: 8.5, font });

  const labelY2 = toPtY(85.8);
  page.drawText('Fone:', { x: toPtX(11.0), y: labelY2, size: 8.5, font });
  page.drawText('Função:', { x: toPtX(52.5), y: labelY2, size: 8.5, font });

  const labelY3 = toPtY(87.8);
  page.drawText('E-mail:', { x: toPtX(11.0), y: labelY3, size: 8.5, font });

  // Footer: Proprietário (RECONHECER POR AUTENTICIDADE)
  const ftrText = 'Proprietário (RECONHECER POR AUTENTICIDADE)';
  page.drawText(ftrText, { x: toPtX(11.0), y: toPtY(92.5), size: 8.5, font: fontBold });
}

/**
 * Generates a filled PDF using pdf-lib based on base PDF bytes and user filled field values.
 */
export async function generateFilledPdf(
  originalPdfBytes: Uint8Array | ArrayBuffer | null,
  fields: DetectedField[],
  flatten: boolean = true,
  documentTitle: string = ''
): Promise<Uint8Array> {
  let pdfDoc: PDFDocument;
  let isBuiltinTemplate = false;

  if (originalPdfBytes && originalPdfBytes.byteLength > 0) {
    try {
      pdfDoc = await PDFDocument.load(originalPdfBytes);
    } catch {
      pdfDoc = await PDFDocument.create();
      pdfDoc.addPage([595.28, 841.89]);
      isBuiltinTemplate = true;
    }
  } else {
    // Create standard A4 document
    pdfDoc = await PDFDocument.create();
    pdfDoc.addPage([595.28, 841.89]);
    isBuiltinTemplate = true;
  }

  const helvetica = await pdfDoc.embedFont(StandardFonts.Helvetica);
  const helveticaBold = await pdfDoc.embedFont(StandardFonts.HelveticaBold);
  const form = pdfDoc.getForm();
  const pages = pdfDoc.getPages();
  const mainPage = pages[0];

  // If built-in template, render full background document graphics & text
  if (isBuiltinTemplate && mainPage) {
    const { width: pW, height: pH } = mainPage.getSize();

    if (documentTitle.toLowerCase().includes('gwm')) {
      drawGwmDocumentTemplate(mainPage, helvetica, helveticaBold, pW, pH);
    } else {
      drawResponsabilidadeDocumentTemplate(mainPage, helvetica, helveticaBold, pW, pH);
    }
  }

  // Render ALL fields onto the document
  for (const field of fields) {
    const pageIndex = Math.max(0, (field.pageNumber || 1) - 1);
    const page = pages[pageIndex] || mainPage;
    if (!page) continue;

    const { width: pageWidth, height: pageHeight } = page.getSize();

    // Convert percentage coordinates to PDF points (0,0 is bottom-left in PDF)
    const x = (field.box.x / 100) * pageWidth;
    const yTop = (field.box.y / 100) * pageHeight;
    const boxWidth = (field.box.width / 100) * pageWidth;
    const boxHeight = (field.box.height / 100) * pageHeight;

    // PDF Y coordinates count from bottom up
    const y = pageHeight - yTop - boxHeight;

    const fieldValue = field.value || '';

    if (flatten) {
      // Draw text directly onto page canvas if value exists
      if (fieldValue.trim().length > 0) {
        const fontSize = field.fontSize || 10;

        let textColor = rgb(0.06, 0.09, 0.16); // dark slate default
        if (field.color && field.color.startsWith('#')) {
          const hex = field.color.replace('#', '');
          const r = parseInt(hex.substring(0, 2), 16) / 255 || 0;
          const g = parseInt(hex.substring(2, 4), 16) / 255 || 0;
          const b = parseInt(hex.substring(4, 6), 16) / 255 || 0;
          textColor = rgb(r, g, b);
        }

        page.drawText(fieldValue, {
          x: x + 1,
          y: y + boxHeight * 0.25,
          size: fontSize,
          font: helveticaBold,
          color: textColor,
          maxWidth: Math.max(boxWidth, 50),
        });
      }
    } else {
      // Create AcroForm editable text field for EVERY field (filled or empty)
      try {
        const fieldName = `field_${field.id}`;
        let textField;
        try {
          textField = form.getTextField(fieldName);
        } catch {
          textField = form.createTextField(fieldName);
        }

        textField.setText(fieldValue);
        textField.addToPage(page, {
          x,
          y,
          width: Math.max(boxWidth, 40),
          height: Math.max(boxHeight, 14),
          borderWidth: 0,
        });
      } catch (err) {
        console.warn('Could not add AcroForm field:', err);
      }
    }
  }

  return await pdfDoc.save();
}

/**
 * Downloads a Uint8Array or Blob as a file
 */
export function downloadFile(
  data: Uint8Array | string,
  fileName: string,
  mimeType: string
) {
  let blob: Blob;
  if (typeof data === 'string') {
    blob = new Blob([data], { type: mimeType });
  } else {
    blob = new Blob([data.buffer as ArrayBuffer], { type: mimeType });
  }

  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = fileName;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  URL.revokeObjectURL(url);
}
