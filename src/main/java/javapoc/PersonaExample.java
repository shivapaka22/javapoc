package javapoc;

import com.sp.dto.Person;

import java.util.Arrays;
import java.util.Collections;
import java.util.Comparator;
import java.util.List;
import java.util.Map;
import java.util.stream.Collectors;

public class PersonaExample {

	public static void main(String[] args) {
		// TODO Auto-generated method stub
		
		List<Person> people = Arrays.asList(
			    new Person("Ava", 28, "Seattle", "Unassigned", 0.0, true, Collections.emptyList()),
			    new Person("Noah", 17, "Portland", "Unassigned", 0.0, true, Collections.emptyList()),
			    new Person("Mia", 35, "Seattle", "Unassigned", 0.0, true, Collections.emptyList()),
			    new Person("Liam", 17, "Portland", "Unassigned", 0.0, true, Collections.emptyList())
//			    new Person("Jian", 60, "China"),
//			    new Person("Paka", 45, "India")

			);

		// Filter and collect
		List<Person> adults = people.stream()
		    .filter(person -> person.getAge() >= 18)
		    .collect(Collectors.toList());
		System.out.println("Adults: " + adults);

		// Transform objects into names
		List<String> names = people.stream()
		    .map(p -> p.getName())
		    .collect(Collectors.toList());
		System.out.println("Names: " + names);

		// Sort by age
		List<Person> sortedByAge = people.stream()
		    .sorted(Comparator.comparingInt(Person::getAge))
		    .collect(Collectors.toList());
		System.out.println("Sorted by age: " + sortedByAge);

		// Count people per city
		Map<String, Long> countByCity = people.stream()
		    .collect(Collectors.groupingBy(Person::getCity, Collectors.counting()));
		System.out.println("Count by city: " + countByCity);

		
		Map<Integer, List<Person>> pList = people.stream()
			    .collect(Collectors.groupingBy(Person::getAge, Collectors.toList()));
		System.out.println("People by age: " + pList);
		
		// Check whether anyone is under 18
		boolean hasMinor = people.stream()
		    .anyMatch(person -> person.getAge() < 18);
		System.out.println("Has a minor? " + hasMinor);
		
		
		//people.stream().map(p->p.getName()).collect(Collectors.toList()).forEach(name -> System.out.print("Name: " + name));
		
		people.stream().collect(Collectors.toMap(p->p.getName(), p-> p.getCity()))
		.forEach((name, city) -> System.out.println("Name: " + name + ", City: " + city));

		
		Map<String, Map<Integer, List<Person>>> peopleByCityAndAge =
			    people.stream()
			        .collect(Collectors.groupingBy(
			            Person::getCity,
			            Collectors.groupingBy(Person::getAge)
			        ));

			System.out.println("Grouped by city and age: " + peopleByCityAndAge);
			
			
			Map<String, List<String>> namesByCity = people.stream()
				    .collect(Collectors.groupingBy(
				        Person::getCity,
				        Collectors.mapping(Person::getName, Collectors.toList())
				    ));

				namesByCity.forEach((city, namess) ->
				    System.out.println(city + ": " + namess)
				);

				
				
				
				


	}

}
