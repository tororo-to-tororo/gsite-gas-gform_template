function createForms() {

  // **************************************
  // config
  // **************************************
  // 生成数
  const number_forms = 10;
  
  // 生成先フォルダ（スクリプトが保存されているフォルダ）
  const scriptId = ScriptApp.getScriptId();
  const scriptFile = DriveApp.getFileById(scriptId);
  const parentFolder = scriptFile.getParents().next();

  // **************************************

  for (let i = 1; i <= number_forms; i++) {
    
    const form = FormApp.create("無題のフォーム");
    const formFile = DriveApp.getFileById(form.getId());
    
    // マイドライブ直下に生成されるため、移動処理
    parentFolder.addFile(formFile);
    DriveApp.getRootFolder().removeFile(formFile);
    
  }

}