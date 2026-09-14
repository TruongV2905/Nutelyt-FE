import { useLocation } from "react-router-dom";

function useGetParam() {
  const location = useLocation();
  const getParam = (paramName: string) => {
    const data = new URLSearchParams(location.search);
    return data.get(paramName); //value của paramName trên thanh url
  };
  return getParam;
}
export default useGetParam;
//custom hook
//lấy value của param trên thanh url
