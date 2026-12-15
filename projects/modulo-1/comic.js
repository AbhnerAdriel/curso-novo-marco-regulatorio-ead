import {deepFreeze} from '../../assets/js/core/freeze.js';

// Transcrição integral da imagem da página 16, conferida visualmente.
export const comic = deepFreeze({
  type: 'comicStory',
  eyebrow: 'HQ · MÓDULO 1 · FUNDAMENTOS E EVOLUÇÃO HISTÓRICA',
  heading: 'Revogado, mas não esquecido',
  originalImage: 'assets/images/modulo-1/hq-original.png',
  originalAlt: 'HQ do Módulo 1: Marina, Prof.ª Helena e Davi descobrem que o Decreto 9.057/2017 foi revogado.',
  attribution: 'Personagens ilustrativos criados para o curso · UFPE/SPREAD.',
  panels: [
    {
      caption: 'Reunião de equipe, sala do curso.',
      characters: ['marina', 'davi'],
      messages: [
        {character: 'davi', text: 'Marina, precisamos revisar nossa licenciatura da UAB/UFPE. Você acompanha os estudantes, o que tem visto?'},
        {character: 'marina', text: 'Muita gente abre o material e some. E ouvi dizer que o decreto da EaD mudou!'}
      ]
    },
    {
      caption: 'A professora regente apresenta a linha do tempo.',
      characters: ['marina', 'helena'],
      messages: [
        {character: 'helena', text: 'Calma, Marina. Para entender a norma de hoje, vamos olhar a história: correspondência, rádio, TV, depois a internet.'},
        {character: 'marina', text: 'Então a EaD não nasceu com o Moodle?'}
      ],
      sign: ['Correspondência', 'Rádio · TV', 'LDB 1996 · UAB 2006']
    },
    {
      caption: 'Expansão: acesso e qualidade andam juntos.',
      characters: ['helena', 'davi'],
      messages: [
        {character: 'helena', text: 'Em 2006 nasce a UAB: uma rede de cooperação, não uma universidade.'},
        {character: 'davi', text: 'E a EaD cresceu rápido. Em 2024 já tinha 50,7% das matrículas da graduação.'}
      ],
      sign: ['UAB = REDE', '(CAPES, IPES,', 'estados, municípios)']
    },
    {
      caption: 'Um equívoco comum surge na reunião.',
      characters: ['marina', 'davi'],
      messages: [
        {character: 'davi', text: 'Então vamos aplicar o Decreto nº 9.057/2017, certo?'},
        {character: 'marina', text: 'Será?'}
      ]
    },
    {
      caption: 'A professora corrige com a norma na mão.',
      characters: ['helena', 'davi', 'marina'],
      messages: [
        {character: 'helena', text: 'Alto lá! O Decreto 9.057/2017 foi REVOGADO pelo Decreto 12.456/2025.'},
        {character: 'davi', text: 'Ele fica só como marco histórico!'}
      ],
      sign: ['9.057/2017', 'REVOGADO', '12.456/2025', 'VIGENTE']
    },
    {
      caption: 'Fim do Módulo 1 · Próximo: Unidade 2.',
      characters: ['marina', 'helena', 'davi'],
      messages: [
        {character: 'davi', text: 'Combinado: decisões novas, sempre pelo Decreto 12.456/2025.'},
        {character: 'marina', text: 'Na próxima conversa: o vocabulário do art. 3º!'}
      ]
    }
  ]
});
