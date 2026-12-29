/**
 * Notice shown before collecting data (Ley 1581 de 2012). Change `version`
 * whenever the text changes, so the person is asked again and each acceptance
 * points to the text that was read.
 *
 * Draft for the academic project: the controller, the contact address and the
 * wording need a legal review before handling real data.
 */
export const consentNotice = {
  version: '2026-12-29.2',
  title: 'Autoriza el uso de tus datos',
  intro: 'Antes de pedirte información, queremos que sepas cómo la tratamos según la Ley 1581 de 2012.',
  sections: [
    {
      heading: 'Qué datos usamos',
      body: 'Tu nombre, documento, celular, correo y EPS. Con tu permiso, también tu ubicación mientras usas la app; para mostrarte la dirección, tu celular la consulta con el servicio de mapas de Apple o Google.',
    },
    {
      heading: 'Para qué los usamos',
      body: 'Para crear tu cuenta, enviarte un paramédico y que pueda atenderte. No los vendemos ni los usamos para publicidad.',
    },
    {
      heading: 'Tus datos de salud',
      body: 'Alergias, condiciones y medicamentos son datos sensibles. Registrarlos es opcional y puedes pedir ayuda sin ellos. Solo los ve el paramédico que atiende tu emergencia.',
    },
    {
      heading: 'Tus derechos',
      body: 'Puedes conocer, actualizar, corregir y eliminar tus datos, o revocar esta autorización. Si no estás de acuerdo con la respuesta, puedes acudir a la Superintendencia de Industria y Comercio.',
    },
    {
      heading: 'Si eres menor de edad',
      body: 'Tu representante legal debe leer y aceptar esta autorización contigo.',
    },
    {
      heading: 'Responsable y contacto',
      body: 'Equipo MediAlert (proyecto académico). Escríbenos a datos@medialert.example.',
    },
  ],
} as const;
