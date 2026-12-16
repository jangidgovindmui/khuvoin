export const wifiOnlyKey='m-eduworld:downloads:wifi-only:v1';

export function readWifiOnly(storage){
 try{return (storage??globalThis.localStorage).getItem(wifiOnlyKey)==='true';}
 catch{return false;}
}

export function writeWifiOnly(enabled,storage){
 try{(storage??globalThis.localStorage).setItem(wifiOnlyKey,enabled?'true':'false');return true;}
 catch{return false;}
}

// A connection speed (effectiveType) is not a network transport.
export function isWifiConnection(nav=globalThis.navigator){
 return nav?.onLine!==false&&nav?.connection?.type==='wifi';
}

export function assertOfflineDownloadAllowed(nav=globalThis.navigator,storage){
 if(!readWifiOnly(storage))return;
 if(isWifiConnection(nav))return;
 const reportedType=nav?.connection?.type;
 if(nav?.onLine===false)throw new Error('You are offline. Connect to Wi-Fi before downloading.');
 if(reportedType&&reportedType!=='unknown'&&reportedType!=='other'){
  throw new Error('Wi-Fi-only downloads are on. Connect to Wi-Fi to download this PDF.');
 }
 throw new Error('This browser cannot confirm a Wi-Fi connection. To allow new downloads here, turn off Wi-Fi only in Settings → Downloads & Storage.');
}
