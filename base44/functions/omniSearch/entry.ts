import {route} from '../../shared/omni.ts'
export default async function(req:Request):Promise<Response>{
 return route('omniSearch')(req)
}
