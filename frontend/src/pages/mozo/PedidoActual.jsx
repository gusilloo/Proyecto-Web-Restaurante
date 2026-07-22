import {
    useState
} from "react";

import {
    usePedido
} from "../../context/PedidoContext";

import api from "../../services/api";


function PedidoActual() {


    const {
        mesa,
        platos,
        limpiarPedido
    } = usePedido();


    const [mensaje, setMensaje] = useState("");



    const enviarPedido = async () => {

        try {

            setMensaje("");


            if (!mesa || platos.length === 0) {

                setMensaje(
                    "Debe seleccionar una mesa y al menos un plato"
                );

                return;

            }


            await api.post(
                "/pedidos",
                {
                    mesa,
                    platos
                }
            );


            setMensaje(
                "Pedido enviado correctamente"
            );


            limpiarPedido();



        } catch (error) {

            setMensaje(
                "Error al enviar el pedido"
            );

        }

    };



    return (

        <section>

            <h2>
                Pedido actual
            </h2>



            {
                mesa && (

                    <p>
                        Mesa seleccionada: {mesa}
                    </p>

                )
            }




            {
                platos.length > 0 ? (

                    <ul>

                        {
                            platos.map((plato, index) => (

                                <li key={index}>
                                    {plato}
                                </li>

                            ))
                        }

                    </ul>


                ) : (

                    <p>
                        No hay platos seleccionados.
                    </p>

                )

            }




            <button
                onClick={enviarPedido}
            >

                Enviar pedido

            </button>




            {
                mensaje && (

                    <p>
                        {mensaje}
                    </p>

                )
            }


        </section>

    );

}


export default PedidoActual;