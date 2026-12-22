interface Window {
  LanguageModel?: {availability(options?:object):Promise<string>,create(options?:object):Promise<{prompt(s:string, options?:object):Promise<string>,destroy():void}>}
  showOpenFilePicker?: (...args:any[])=>Promise<FileSystemFileHandle[]>
  SpeechRecognition?: any
  webkitSpeechRecognition?: any
}
