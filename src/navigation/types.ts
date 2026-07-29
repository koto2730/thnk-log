export type HomeStackParamList = {
  Home: undefined;
  Input: { aiGeneratedText?: string } | undefined;
  Edit: { id: string };
  QrCode: { text: string };
  AiAssist: { initialText?: string; returnToInput?: boolean } | undefined;
};

export type OtherStackParamList = {
  About: undefined;
  QrCamera: undefined;
  Import: undefined;
  ImportLegacy: undefined;
  AiSettings: undefined;
};

export type DrawerParamList = {
  HomeStack: undefined;
  OtherStack: undefined;
};
