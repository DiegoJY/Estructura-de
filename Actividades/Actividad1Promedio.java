import java.util.Arrays;

public class Actividad1Promedio {
    public static void main(String[] args) {
        int[] arreglo = {12, 24, 16, 15, 20, 18, 6, 10, 12, 11, 15, 12};
        // Sacar el promedio de el arreglo
        int suma = 0;
        for (int i = 0; i < arreglo.length; i++){
            suma += arreglo[i];
        }
        System.out.println("Suma total de todos los elementos en el array: " + suma);

        double promedio = (double) suma / arreglo.length;
        System.out.println("Promedio Total del arreglo: " + promedio);

        int valoresMayores = 0;
        for (int i = 0; i < arreglo.length; i++){
            if (arreglo[i] > promedio) {
                valoresMayores ++;
            }
        }
        System.out.println("Valores Mayores al promedio: " + valoresMayores);

        int[] valSup = new int[valoresMayores];
        int count1 = 0;
        for (int i = 0; i < arreglo.length; i++){
            if (arreglo[i] > promedio) {
                valSup[count1] = arreglo[i];
                count1 += 1;
            }
        }
        System.out.println("Arreglo con valores superiores al promedio: "+ Arrays.toString(valSup));

        int valoresMenores = 0;
        for (int i = 0; i < arreglo.length; i++){
            if (arreglo[i] < promedio) {
                valoresMenores ++;
            }
        }

        int count2 = 0;
        int[] valInf = new int[valoresMenores];
        for (int i = 0; i < arreglo.length; i++){
            if (arreglo[i] < promedio) {
                valInf[count2] = arreglo[i];
                count2 += 1;
            }
        }
        System.out.println("Arreglo con valores inferiores al promedio: "+ Arrays.toString(valInf));

    }

}
