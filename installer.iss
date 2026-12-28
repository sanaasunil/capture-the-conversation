#define MyAppName "Capture the Conversation"
#define MyAppVersion "1.0.0"
#define MyAppPublisher "Sana Sunil"
#define MyAppExeName "CaptureTheConversation.exe"

[Setup]
AppId={{6C1B4F2A-7E93-4D68-A5C1-9F2B7A84D310}
AppName={#MyAppName}
AppVersion={#MyAppVersion}
AppPublisher={#MyAppPublisher}

DefaultDirName={localappdata}\Programs\Capture the Conversation
DefaultGroupName={#MyAppName}

UninstallDisplayIcon={app}\{#MyAppExeName}
LicenseFile=LICENSE

OutputDir=installer
OutputBaseFilename=CaptureTheConversation-Setup-1.0.0

ArchitecturesAllowed=x64
ArchitecturesInstallIn64BitMode=x64
PrivilegesRequired=lowest

Compression=lzma2
SolidCompression=yes
WizardStyle=modern

[Tasks]
Name: "desktopicon"; Description: "Create a desktop shortcut"; GroupDescription: "Additional shortcuts:"

[Files]
Source: "dist\CaptureTheConversation\*"; DestDir: "{app}"; Flags: ignoreversion recursesubdirs createallsubdirs

[Icons]
Name: "{group}\Capture the Conversation"; Filename: "{app}\{#MyAppExeName}"
Name: "{autodesktop}\Capture the Conversation"; Filename: "{app}\{#MyAppExeName}"; Tasks: desktopicon

[Run]
Filename: "{app}\{#MyAppExeName}"; Description: "Launch Capture the Conversation"; Flags: nowait postinstall skipifsilent