import { getActionById } from "@/api/testAction.api";
import { useEffect } from "react";
import { useParams } from "react-router-dom"

export default function EditTestAction() {
    const {actionId} = useParams<{actionId:string}>();
    useEffect(()=>{
        async function fetchAction(){
            const response = await getActionById(actionId!);
            console.log(response);
        }
        fetchAction();
    },[]);
  return (
    <div>
        
    </div>
  )
}
