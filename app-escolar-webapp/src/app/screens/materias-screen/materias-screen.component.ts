import { Component, OnInit, ViewChild, AfterViewInit} from '@angular/core';
import { MatDialog } from '@angular/material/dialog';
import { MatPaginator } from '@angular/material/paginator';
import { MatTableDataSource, MatTableModule} from '@angular/material/table';
import { Router } from '@angular/router';
import { EliminarUserModalComponent } from 'src/app/modals/eliminar-user-modal/eliminar-user-modal.component';
import { FacadeService } from 'src/app/services/facade.service';
import { MateriasService } from 'src/app/services/materias.service';
import {MatSort, Sort, MatSortModule} from '@angular/material/sort';

@Component({
  selector: 'app-materias-screen',
  templateUrl: './materias-screen.component.html',
  styleUrls: ['./materias-screen.component.scss']
})
export class MateriasScreenComponent implements OnInit, AfterViewInit {

  public name_user: string = "";
  public rol: string = "";
  public token: string = "";
  public lista_materias: any[] = [];

  //Para la tabla
  displayedColumns: string[] = ['nrc', 'nombre', 'seccion', 'diasSemana', 'hora_inicio', 'hora_fin', 'salon', 'programa_educativo', 'profesor', 'creditos', 'editar', 'eliminar'];
  dataSource = new MatTableDataSource<DatosUsuario>(this.lista_materias as DatosUsuario[]);

  @ViewChild(MatPaginator) paginator: MatPaginator;
  @ViewChild(MatSort) set matSort(sort: MatSort) {
    this.dataSource.sort = sort;
  }

  ngAfterViewInit() {
    this.dataSource.paginator = this.paginator;
  }

  constructor(
    public facadeService: FacadeService,
    public materiasService: MateriasService,
    private router: Router,
    public dialog: MatDialog
  ) {
  }

  ngOnInit(): void {
    this.name_user = this.facadeService.getUserCompleteName();
    this.rol = this.facadeService.getUserGroup();
    //Validar que haya inicio de sesión
    //Obtengo el token del login
    this.token = this.facadeService.getSessionToken();
    console.log("Token: ", this.token);
    if(this.token == ""){
      this.router.navigate(["/"]);
    }
    //Obtener maestros
    this.obtenerMaterias();

  }

  // Método para aplicar el filtro
  applyFilter(event: Event) {
    const filterValue = (event.target as HTMLInputElement).value;
    this.dataSource.filter = filterValue.trim().toLowerCase();

    if (this.dataSource.paginator) {
      this.dataSource.paginator.firstPage();
    }
  }

  // Consumimos el servicio para obtener los maestros
  //Obtener maestros
  public obtenerMaterias() {
    this.materiasService.obtenerListaMaterias().subscribe(
      (response) => {
        this.lista_materias = response;
        console.log("Lista users: ", this.lista_materias);
        if (this.lista_materias.length > 0) {
          //Agregar datos del nombre e email (manejo defensivo si la estructura cambia)
          this.lista_materias.forEach(usuario => {
            if (usuario.user && typeof usuario.user === 'object') {
              usuario.first_name = usuario.user.first_name || '';
              usuario.last_name = usuario.user.last_name || '';
              usuario.email = usuario.user.email || '';
            } else {
              // Algunos endpoints devuelven directamente los campos en el objeto
              usuario.first_name = usuario.first_name || usuario.firstName || '';
              usuario.last_name = usuario.last_name || usuario.lastName || '';
              usuario.email = usuario.email || usuario.user_email || '';
            }
          });
          console.log("Materias: ", this.lista_materias);

          // Set the data on the existing dataSource so paginator/sort remain attached
          this.dataSource.data = this.lista_materias as DatosUsuario[];
        }
      }, (error) => {
        console.error("Error al obtener la lista de materias: ", error);
        alert("No se pudo obtener la lista de materias");
      }
    );
  }

  public goEditar(idUser: number) {
    this.router.navigate(["registro-materias/"]);
  }

  public delete(idUser: number) {
    // Administrador puede eliminar cualquier maestro
    // Maestro solo puede eliminar su propio registro
    const userId = Number(this.facadeService.getUserId());
    if (this.rol === 'administrador' || (this.rol === 'maestro' && userId === idUser)) {
      //Si es administrador o es maestro, es decir, cumple la condición, se puede eliminar
      const dialogRef = this.dialog.open(EliminarUserModalComponent,{
        data: {id: idUser, rol: 'maestro'}, //Se pasan valores a través del componente
        height: '288px',
        width: '328px',
      });

    dialogRef.afterClosed().subscribe(result => {
      if(result.isDelete){
        console.log("Materia eliminada");
        alert("Maestro eliminado correctamente.");
        //Recargar página
        window.location.reload();
      }else{
        alert("Materia no se ha podido eliminar.");
        console.log("No se eliminó la materia");
      }
    });
    }else{
      alert("Nuh uh tienes permisos para eliminar este materia.");
    }

  }


}
//Esto va fuera de la llave que cierra la clase
export interface DatosUsuario {
  id: number,
  nrc: number;
  nombre: string;
  seccion: string;
  diasSemana: string;
  hora_inicio: string,
  hora_fin: string,
  salon: string,
  programa_educativo: string,
  profesor: string,
  creditos: number,
}
