interface Window {
  LanguageModel?: {availability():Promise<string>,create():Promise<{prompt(s:string):Promise<string>,destroy():void}>}
  showOpenFilePicker?: (...args:any[])=>Promise<FileSystemFileHandle[]>
  SpeechRecognition?: any
  webkitSpeechRecognition?: any
}
