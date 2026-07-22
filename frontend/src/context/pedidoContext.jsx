import {
    createContext,
    useContext,
    useState
} from "react";

const PedidoContext = createContext();

export function PedidoProvider({ children }) {

    const [mesa, setMesa] = useState(null);

    const [platos, setPlatos] = useState([]);

    const seleccionarMesa = (numeroMesa) => {

        setMesa(numeroMesa);

    };

    const agregarPlato = (plato) => {

        setPlatos((prev) => [

            ...prev,

            plato

        ]);

    };

    const limpiarPedido = () => {

        setMesa(null);

        setPlatos([]);

    };

    return (

        <PedidoContext.Provider
            value={{

                mesa,

                platos,

                seleccionarMesa,

                agregarPlato,

                limpiarPedido

            }}
        >

            {children}

        </PedidoContext.Provider>

    );

}

export function usePedido() {

    return useContext(PedidoContext);

}